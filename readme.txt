1. Clone the repo

2. Create virtual environment
--> python3 -m venv .venv

3. Activate virtual environment
--> source ./.venv/bin/activate

4. Install dependencies
--> pip install -r requirements.txt

5. Run required files one by one
--> python3 1_tokenizer.py
--> python3 2_vocabulary.py
--> ...

Step 1: Initialize Your Node.js Project
mkdir js-hf-chatbot
cd js-hf-chatbot
npm init -y

Step 2: Install the Node Modules
npm install @huggingface/inference dotenv

Step 3: Secure Your API Key in .env
HF_TOKEN=hf_your_actual_token_here

Step 4: Write the Chatbot Code
Create a new file named chatbot.js and write the following code for init

Step 5: Run the Chatbot
node chatbot.js