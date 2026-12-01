import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";

export async function tokenGoogle(env, params) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      ...params,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw new Error("Pertukaran token Google gagal (HTTP " + response.status + ").");
  return response.json();
}

function bukaBrowser(url) {
  const command =
    process.platform === "win32"
      ? ["rundll32.exe", "url.dll,FileProtocolHandler"]
      : [process.platform === "darwin" ? "open" : "xdg-open"];
  const [program, ...args] = command;
  return spawn(program, [...args, url], { stdio: "ignore", windowsHide: true });
}

export async function otorisasi(env) {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const redirectUri = `http://127.0.0.1:${server.address().port}/oauth/callback`;
  const query = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    scope: "https://www.googleapis.com/auth/drive.file",
    response_type: "code",
    access_type: "offline",
    prompt: "consent select_account",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });

  let timer;
  try {
    const code = await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Waktu otorisasi Google habis.")), 180000);
      server.on("request", (request, response) => {
        const url = new URL(request.url, redirectUri);
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.setHeader("Cache-Control", "no-store");
        response.setHeader("Referrer-Policy", "no-referrer");
        if (url.pathname !== "/oauth/callback" || url.searchParams.get("state") !== state) {
          response.writeHead(400).end("Permintaan otorisasi tidak valid.");
          return;
        }
        const code = url.searchParams.get("code");
        response.end(
          '<!doctype html><html lang="id"><title>Otorisasi Google Drive</title>' +
            "<script>history.replaceState(null, '', '/selesai')</script>" +
            "<p>Kembali ke terminal untuk melihat hasil setup Google Drive.</p></html>",
        );
        if (code) resolve(code);
        else reject(new Error("Persetujuan Google dibatalkan atau ditolak."));
      });
      const browser = bukaBrowser(`https://accounts.google.com/o/oauth2/v2/auth?${query}`);
      browser.once("error", () => reject(new Error("Browser default tidak dapat dibuka.")));
      browser.once("exit", (status) => {
        if (status) reject(new Error("Browser default tidak dapat dibuka."));
      });
    });
    const result = await tokenGoogle(env, {
      code,
      code_verifier: verifier,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    });
    if (!result.refresh_token) throw new Error("Google tidak mengembalikan refresh token.");
    if (!result.scope?.split(" ").includes("https://www.googleapis.com/auth/drive.file")) {
      throw new Error("Izin Google Drive belum diberikan.");
    }
    return result.refresh_token;
  } finally {
    clearTimeout(timer);
    server.closeAllConnections();
    server.close();
  }
}
