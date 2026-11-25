import axios from 'axios'
import 'dotenv/config'

try {
  const start = Date.now()

  const response = await axios.post(
    'https://integrate.api.nvidia.com/v1/chat/completions',
    {
      model: 'nvidia/nemotron-3.5-lightning-30b-a3b',
      messages: [
        {
          role: 'user',
          content: 'What is 17 multiplied by 23? Give a short answer.'
        }
      ],
      max_tokens: 4096,
      temperature: 0.2,
      stream: false
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      timeout: 60000
    }
  )

  console.log('SUCCESS')
  console.log(JSON.stringify(response.data, null, 2))
  console.log(
    'Time:',
    (Date.now() - start) / 1000,
    'seconds'
  )

} catch (error) {
  console.error('FAILED:', error.message)
  console.error('Status:', error.response?.status)
  console.error('Response:', error.response?.data)
}