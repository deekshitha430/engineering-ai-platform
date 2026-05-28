const API = import.meta.env.VITE_API_URL ?? "";

export async function streamPost(path, body, onChunk, onDone, onError) {
  try {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      onError(`Server error: ${res.status}`);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value, { stream: true });
      for (const line of text.split("\n")) {
        if (!line.startsWith("data: ")) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.error) { onError(data.error); return; }
          if (data.chunk) onChunk(data.chunk);
          if (data.status === "done") onDone();
        } catch {
          // partial JSON line — skip
        }
      }
    }
  } catch (e) {
    onError(e.message);
  }
}
