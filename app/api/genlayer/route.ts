import { NextRequest, NextResponse } from "next/server";
import https from "https";

const GENLAYER_RPC_URL = "https://studio.genlayer.com/api";
const ipv4Agent = new https.Agent({ family: 4 });

export const runtime = "nodejs";

async function postToGenLayer(body: unknown) {
  const payload = JSON.stringify(body);

  return new Promise<any>((resolve, reject) => {
    const request = https.request(
      GENLAYER_RPC_URL,
      {
        method: "POST",
        agent: ipv4Agent,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
      },
      (response) => {
        let data = "";

        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          data += chunk;
        });
        response.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch {
            reject(new Error(`Invalid GenLayer response: ${data}`));
          }
        });
      }
    );

    request.setTimeout(15000, () => {
      request.destroy(new Error("GenLayer StudioNet request timed out"));
    });
    request.on("error", reject);
    request.write(payload);
    request.end();
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = await postToGenLayer(body);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("GenLayer proxy error:", error);
    return NextResponse.json(
      { error: error.message || "Proxy request failed" },
      { status: 500 }
    );
  }
}
