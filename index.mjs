import { SSMClient, GetParametersByPathCommand } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({
  region: "ap-northeast-2",
});

// Lambda 실행 환경 재사용 시 캐시 유지
let cachedConfig = null;

async function getConfig(path) {
  if (cachedConfig) {
    return cachedConfig;
  }

  const response = await ssm.send(
    new GetParametersByPathCommand({
      Path: path,
      Recursive: true,
      WithDecryption: true,
    }),
  );

  cachedConfig = Object.fromEntries(
    response.Parameters.map((param) => [
      param.Name.split("/").pop(),
      param.Value,
    ]),
  );

  return cachedConfig;
}

export const handler = async (event) => {
  const config = await getConfig("/lab21/ai"); // 여기서 본인 경로로 (/lab21)
  const GEMINI_API_KEY = config.token;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/interactions?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      // 직렬화 전달
      body: JSON.stringify({
        model: config.model,
        input: config.prompt,
      }),
    },
  );
  const data = await res.json();
  const response = {
    statusCode: 200,
    body: JSON.stringify(data),
  };
  return response;
};
