frontend

VITE_FIREBASE_API_KEY=AIzaSyBGCfyU3xRQNqiPCicx4R-qVjvprNdLIRI
VITE_SERVER_URL=http://localhost:8000
VITE_RAZORPAY_KEY_ID=rzp_test_U0ZfDyUVPsRJiK


Gateway

PORT=8000
AUTH_SERVICE_URL=http://localhost:8001
CHAT_SERVICE_URL=http://localhost:8002
AGENT_SERVICE_URL=http://localhost:8003
BILLING_SERVICE_URL=http://localhost:8004

FRONTEND_URL=http://localhost:5173
REDIS_URL=redis://localhost:6379


Agent

PORT=8003
MONGO_URL=mongodb+srv://omjha003_db_user:IYB9je1ZwHAOkPCy@cluster0.7oknpbl.mongodb.net/agent

GROQ_API_KEY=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
GOOGLE_API_KEY=AQ.Ab8RN6IleK62WHWS1O_SVT5oeSQtYoTgvMHLHeU5mnOEPFYubg
OPENROUTER_API_KEY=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
TAVILY_API_KEY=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

AUTH_SERVICE_URL=http://localhost:8001
CHAT_SERVICE_URL=http://localhost:8002

REDIS_URL=redis://localhost:6379

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIAT4OYM7XQYV7AWFWU
AWS_SECRET_KEY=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
AWS_BUCKET_NAME=mulagent-ai-agent

POLLINATIONS_API_KEY=sk_iphxHSARv1LqzDyDZJmk8QFQPsSx4uOb
INTERNAL_SERVICE_SECRET=mulagent_internal_secret_key


auth

PORT=8001
MONGO_URL=mongodb+srv://omjha003_db_user:IYB9je1ZwHAOkPCy@cluster0.7oknpbl.mongodb.net/auth
REDIS_URL=redis://localhost:6379
INTERNAL_SERVICE_SECRET=mulagent_internal_secret_key


billing

PORT=8004
MONGO_URL=mongodb+srv://omjha003_db_user:IYB9je1ZwHAOkPCy@cluster0.7oknpbl.mongodb.net/billing
AUTH_SERVICE_URL=http://localhost:8001
RAZORPAY_KEY_ID=rzp_test_U0ZfDyUVPsRJiK
RAZORPAY_KEY_SECRET=N4LkrZLM6X2Wsh7EN3dVwn2P
INTERNAL_SERVICE_SECRET=mulagent_internal_secret_key



chat

PORT=8002
MONGO_URL=mongodb+srv://omjha003_db_user:IYB9je1ZwHAOkPCy@cluster0.7oknpbl.mongodb.net/chat


backend/services/auth/serviceAccountKey.json
{
  "type": "service_account",
  "project_id": "mulagent-ai",
  "private_key_id": "8669c209b9b174b7f1062bd3515e42d8534ea92c",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEuwIBADANBgkqhkiG9w0BAQEFAASCBKUwggShAgEAAoIBAQDRONHYAcjEyr36\nYdCQQhQb+kODNW7FmQ1RHEG2/FVkD51gcTDWbU7oaWRpfSrVD27EWC9AfjVPD0OC\nSqeIULNrvnWwZrESFcg8ECyNmkjBj/pEr2I248W0hPYKpL43DWiWLqukSQ2gpDf6\nyubQBkB2XDYr7zCuSrGF1SyDXwhe4egNw4eNGjAmhmajqvLDrA9sc88ndByK1orP\nggirwsTo7RuMTJtkZ3BiunBgtjlFcTuTH4HWD96NYp4Ge7wbbOkkE3bCNVwgtj1z\nA5jGQkkj3RlZo1Qv5z4hVy2G5Q31GyR01lcEQhHucQKw78xBD9d19ANnls8yd6Zw\nb6fSHO6zAgMBAAECgf9Y1hRD8H4CRHoy7+8e61Y4JIuGEUOq1muEUfsu0PXXbTBM\nD8PGe6NScjp9XPUftbqfcNI5ECqSgM8P0G/r8YtwtFSq3u+3Cu8UK2OMVkMn7RQK\nSTq3ejKR8+LrO6HvJKjD6Nn4mwxH3KXoVz8Qe5cWqqpVyiCUrbwZZFECQ9fKCsOQ\n1MZTixZ9R6rQfKfltgMCUSxCC/8lCFtTM8IcxZJ8N5Nk9v8w6DguSLeYudh0/JkU\nBW6rtQF/KFxXimuM/aPaGHFeAzKcTWqViEAWkU0gZENxPniS3+7tpldXdtOSx02h\nYOTk95VY4trRUftSnhptyYI1KV7UBH8f3nBRCFUCgYEA9E2VhpeNQQpo4H1yyR7x\nPyTrnJalTFK4MN/x9uZwGgFx1wbd8j5x9CtrzaVix1y180EpFKLksIO6w/98oVCN\nuU84ZDk27NKDGmGBVJXEANx8cb5yl46letunYeTwuNpGxtVVwYZFAog4pOYINJDB\nLF8fmVUssH5Ryl9j82YqCocCgYEA2z0/VhQf2/TcY8cuV16gLfcnrkR0uDeUGnKa\neKeT8Ld2afC6wFUNPz9OZ6oIN8c2j4boRWrkWKgBNeCa3dC74cbggF7xVCrfd6YA\nazx2TMRzSJ2HI0VM0LBpr2Q88d3SENNbjRPdUYtEX26ktX9SnGDNfwtrWV6vkzHc\n7L41qXUCgYApKznbaIahQ0PRMNK7Gb/FyE78IFbSuc3YTqTT2plhiITKm5mjTOqf\nHwIXsZsnxXPT/lMR6zFmnYxHozI5bP21EKiMGygqWH9HXs8QlfxluMIv2MwuxhcU\n0Rcv5Ai83eu3bhP5fMr8VkBVaX5QfWRQOed1S2kwhNj7pX+OcNT82QKBgCSq5Lnv\n2bg/BtFFUfHY6K9nY+KYnnDlEsctnbpKRMsA1DQ5x/I9B18ppmJeJMu3bN+qb5SU\noSZWywUI0L4CmDnVulyeBHzQQtnPEMjeruZ+AM4HUr/KamOI7dQgzrShJe4ce3Zn\n+R8XTNMtPS0B4342DoiOD2E+Hd1ffJS351+1AoGBAKp1eDeX/be/V9b2QrASnzUB\nlZ3qyjjHNp9ddyAVMBnrrXPTrHHWmQGwL6XeVs1gbTK1vDFOQaZQzYhKIqG+aWGB\nhMMfRFFVcion/uVZEm72qvq1Lg69yiawLkKv4Im7FVLB1UcS+viIJ+QaQPug9QIo\nyP98/9kqjxLYpn/567/n\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-fbsvc@mulagent-ai.iam.gserviceaccount.com",
  "client_id": "112734703601704475609",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40mulagent-ai.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
}

