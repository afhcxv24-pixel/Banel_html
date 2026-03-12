# ===============================================
# من main.py و stravex_token.py
# ===============================================

import requests
import time
import json
from datetime import datetime
from stravex_crypto import encrypt_api

def guest_token(uid, password):
    """تسجيل دخول ضيف (من main.py - fetch_jwt_token_direct)"""
    try:
        url = "https://100067.connect.garena.com/oauth/guest/token/grant"
        headers = {
            "Host": "100067.connect.garena.com",
            "User-Agent": "GarenaMSDK/4.0.19P4(G011A ;Android 9;en;US;)",
            "Content-Type": "application/x-www-form-urlencoded",
            "Accept-Encoding": "gzip, deflate, br",
            "Connection": "close",
        }
        data = {
            "uid": f"{uid}",
            "password": f"{password}",
            "response_type": "token",
            "client_type": "2",
            "client_secret": "",
            "client_id": "100067",
        }
        
        response = requests.post(url, headers=headers, data=data)
        data = response.json()
        
        if "access_token" not in data or "open_id" not in data:
            return None

        return {
            'access_token': data['access_token'],
            'open_id': data['open_id']
        }
    except Exception as e:
        print(f"خطأ: {e}")
        return None

def make_jwt(access_token, open_id):
    """توليد JWT (من main.py - TOKEN_MAKER)"""
    now = datetime.now()
    now = str(now)[:len(str(now)) - 7]
    
    data = bytes.fromhex('1a13323032352d30372d33302031313a30323a3531220966726565206669726528013a07312e3131342e32422c416e64726f6964204f5320372e312e32202f204150492d323320284e32473438382f373030323530323234294a0848616e6468656c645207416e64726f69645a045749464960c00c68840772033332307a1f41524d7637205646507633204e454f4e20564d48207c2032343635207c203480019a1b8a010f416472656e6f2028544d292036343092010d4f70656e474c20455320332e319a012b476f6f676c657c31663361643662372d636562342d343934622d383730622d623164616364373230393131a2010c3139372e312e31322e313335aa0102656eb201203939366136323964626364623339363462653662363937386635643831346462ba010134c2010848616e6468656c64ca011073616d73756e6720534d2d473935354eea014066663930633037656239383135616633306134336234613966363031393531366530653463373033623434303932353136643064656661346365663531663261f00101ca0207416e64726f6964d2020457494649ca03203734323862323533646566633136343031386336303461316562626665626466e003daa907e803899b07f003bf0ff803ae088004999b078804daa9079004999b079804daa907c80403d204262f646174612f6170702f636f6d2e6474732e667265656669726574682d312f6c69622f61726de00401ea044832303837663631633139663537663261663465376665666630623234643964397c2f646174612f6170702f636f6d2e6474732e667265656669726574682d312f626173652e61704bf00403f804018a050233329a050a32303139313138363933a80503b205094f70656e474c455332b805ff7fc00504e005dac901ea0507616e64726f6964f2055c4b71734854394748625876574c6668437950416c52526873626d43676542557562555551317375746d525536634e30524f3751453141486e496474385963784d614c575437636d4851322b7374745279377830663935542b6456593d8806019006019a060134a2060134b2061e40001147550d0c074f530b4d5c584d57416657545a065f2a091d6a0d5033')
    
    old_open_id = "996a629dbcdb3964be6b6978f5d814db"
    old_access_token = "ff90c07eb9815af30a43b4a9f6019516e0e4c703b44092516d0defa4cef51f2a"
    
    data = data.replace(old_open_id.encode(), open_id.encode())
    data = data.replace(old_access_token.encode(), access_token.encode())
    
    encrypted = encrypt_api(data.hex())
    final_payload = bytes.fromhex(encrypted)
    
    headers = {
        "Host": "loginbp.ggblueshark.com",
        "X-Unity-Version": "2018.4.11f1",
        "Accept": "*/*",
        "Authorization": "Bearer",
        "ReleaseVersion": "OB52",
        "X-GA": "v1 1",
        "Accept-Encoding": "gzip, deflate, br",
        "Accept-Language": "en-GB,en-US;q=0.9,en;q=0.8",
        "Content-Type": "application/x-www-form-urlencoded",
        "Content-Length": str(len(final_payload)),
        "User-Agent": "Free%20Fire/2019118692 CFNetwork/3826.500.111.2.2 Darwin/24.4.0",
        "Connection": "keep-alive"
    }
    
    url = "https://loginbp.ggblueshark.com/MajorLogin"
    response = requests.post(url, headers=headers, data=final_payload, verify=False)
    
    if response.status_code == 200:
        if len(response.text) < 10:
            return None
        token = response.text[response.text.find("eyJhbGciOiJIUzI1NiIsInN2ciI6IjEiLCJ0eXAiOiJKV1QifQ"):-1]
        second_dot = token.find(".", token.find(".") + 1)
        token = token[:second_dot + 44]
        return token
    return None

def get_jwt_token(uid, password):
    """الحصول على JWT كامل"""
    guest_data = guest_token(uid, password)
    if not guest_data:
        return None
    return make_jwt(guest_data['access_token'], guest_data['open_id'])