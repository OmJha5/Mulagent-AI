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


