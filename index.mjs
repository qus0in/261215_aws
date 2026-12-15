// import {
//   SSMClient,
//   GetParametersByPathCommand
// } from "@aws-sdk/client-ssm";

// const ssm = new SSMClient({
//   region: "ap-northeast-2"
// });

// // Lambda 실행 환경 재사용 시 캐시 유지
// let cachedConfig = null;

// async function getConfig(path) {
//   if (cachedConfig) {
//     return cachedConfig;
//   }

//   const response = await ssm.send(
//     new GetParametersByPathCommand({
//       Path: path,
//       Recursive: true,
//       WithDecryption: true
//     })
//   );

//   cachedConfig = Object.fromEntries(
//     response.Parameters.map(param => [
//       param.Name.split("/").pop(),
//       param.Value
//     ])
//   );

//   return cachedConfig;
// }

export const handler = async (event) => {
  // const config = await getConfig("/lab21/app");
  // const GEMINI_API_KEY = config['ai-api-key'];
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY 환경변수가 없습니다.");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/interactions?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: {
        //   "x-goog-api-key": GEMINI_API_KEY,
        "Content-Type": "application/json",
        //   "Api-Revision": "2026-05-20",
      },
      // 직렬화 전달
      body: JSON.stringify({
        model: "gemini-3.5-flash-lite",
        input:
          "마크다운 없는 평문으로, AWS 부트캠프를 주제로, 500자 이내의 나폴리탄/안전수칙 계열의 한글 괴담을 작성해줘.",
      }),
    },
  );
  const data = await res.json();
  const response = {
    statusCode: 200,
    // body: JSON.stringify('Hello from Lambda!'),
    body: JSON.stringify(data),
  };
  return response;
};
