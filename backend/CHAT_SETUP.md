# 🤖 AI Chat Feature Setup

## Overview
The AI chat feature uses **Grok API** (xAI) to create an intelligent chatbot that can answer questions about your datasets.

## Setup Instructions

### 1. Get your Grok API Key
1. Go to [https://console.x.ai/](https://console.x.ai/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key

### 2. Configure Environment
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your API key:
   ```
   XAI_API_KEY=your-actual-api-key-here
   ```

### 3. Dependencies
Already installed! The following packages are needed:
- `openai` (works with Grok API)
- `python-dotenv`

## API Endpoints

### POST `/chat`
Ask questions about your dataset.

**Request Body:**
```json
{
  "file_id": "uuid-of-uploaded-file",
  "question": "What is the average salary in the IT department?",
  "conversation_id": "optional-conversation-id"
}
```

**Response:**
```json
{
  "answer": "Based on the data, the average salary in the IT department is $68,500...",
  "conversation_id": "uuid-for-this-conversation"
}
```

### DELETE `/chat/{conversation_id}`
Clear chat history for a specific conversation.

## Features

✅ **Contextual Understanding**: The AI knows your dataset structure and content
✅ **Conversation Memory**: Maintains context across multiple questions
✅ **Statistical Analysis**: Can perform calculations and provide insights
✅ **Natural Language**: Ask questions in plain English
✅ **Data-Aware**: Uses actual data values in responses

## Example Questions

- "What is the correlation between age and salary?"
- "Which department has the highest average rating?"
- "How many outliers were detected in the age column?"
- "What are the top 3 most common values in the department column?"
- "Is there any missing data in the dataset?"
- "What insights can you provide about this data?"
- "Compare the salary distribution across departments"

## How It Works

1. **First message**: System builds comprehensive data context (stats, sample data, correlations)
2. **AI receives**: Full dataset summary with your question
3. **AI analyzes**: Uses Grok to understand and answer
4. **Memory**: Conversation history maintained for follow-up questions
5. **Limits**: History limited to last 20 messages to prevent token overflow

## Model Used
- **Grok Beta** (`grok-beta`) - Latest Grok model from xAI

## Token Limits
- Max tokens per response: 500
- Temperature: 0.7 (balanced creativity)

## Troubleshooting

**"AI chat is not configured"**
- Check that `XAI_API_KEY` is set in `.env`
- Verify the API key is valid
- Restart the backend server after adding the key

**"Cleaned file not found"**
- Make sure to clean the data first using `/clean-data`
- The chat works on cleaned data, not raw uploads

## Cost Considerations
Each chat message consumes API tokens. Monitor your usage at [console.x.ai](https://console.x.ai/).
