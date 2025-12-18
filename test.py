import requests

# URL твоего API
url = "http://172.24.0.61:8010/api/DigitalGovernment/Getbirth?pageNumber=0&pageSize=10&RegistrationDate=2025-08-25"

# если нужен токен/авторизация, можно добавить headers
# headers = {"Authorization": "Bearer YOUR_TOKEN"}

response = requests.get(url)  # , headers=headers

if response.status_code == 200:
    data = response.json()
    print(data)  # данные будут в Python-формате (словарь/список)
else:
    print("Ошибка:", response.status_code)
