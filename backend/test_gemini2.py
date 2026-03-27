import google.generativeai as genai

genai.configure(api_key='AIzaSyB-9gF5lJEt_sC2qPbPD4kZNEFAju2wWVo')
try:
    models = genai.list_models()
    for m in models:
        print(m.name, m.supported_generation_methods)
except Exception as e:
    print(e)
