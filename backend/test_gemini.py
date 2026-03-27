import asyncio
import google.generativeai as genai
import sys

async def main():
    try:
        genai.configure(api_key='AIzaSyB-9gF5lJEt_sC2qPbPD4kZNEFAju2wWVo')
        model = genai.GenerativeModel('gemini-2.5-flash-lite')
        response = await model.generate_content_async('Hello')
        print("SUCCESS")
    except Exception as e:
        print("ERROR:", str(e))

asyncio.run(main())
