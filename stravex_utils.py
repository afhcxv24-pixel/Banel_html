# ===============================================
# من stravex_utils.py
# ===============================================

import json
try:
    from protobuf_decoder.protobuf_decoder import Parser
except ImportError:
    class Parser:
        def parse(self, data):
            return {"error": "protobuf_decoder not installed"}

def DeCode_PackEt(input_text):
    """فك تشفير الحزمة (من stravex_utils.py)"""
    try:
        parser = Parser()
        parsed_results = parser.parse(input_text)
        return json.dumps(parsed_results.to_dict())
    except Exception as e:
        print(f"error {e}")
        return None

def get_player_status(packet):
    """الحصول على حالة اللاعب (من main.py)"""
    try:
        json_result = DeCode_PackEt(packet)
        parsed_data = json.loads(json_result)

        if "5" not in parsed_data or "data" not in parsed_data["5"]:
            return "OFFLINE"

        json_data = parsed_data["5"]["data"]
        if "1" not in json_data or "data" not in json_data["1"]:
            return "OFFLINE"

        data = json_data["1"]["data"]
        if "3" not in data:
            return "OFFLINE"

        status = data["3"]["data"]

        if status == 1:
            return "SOLO"
        elif status == 2:
            return "INSQUAD"
        elif status in [3, 5]:
            return "INGAME"
        elif status == 4:
            return "IN ROOM"
        else:
            return "NOTFOUND"
    except:
        return "OFFLINE"

def get_player_info_from_api(uid):
    """الحصول على معلومات اللاعب من API (من main.py)"""
    try:
        import requests
        res = requests.get(f"https://tmk-all-info.vercel.app/info/{uid}", timeout=10)
        data = res.json()
        info = data["basicInfo"]
        return {
            'name': info["nickname"],
            'region': info["region"],
            'level': info["level"]
        }
    except Exception as e:
        print(f"⚠️ Error: {e}")
        return None

def xMsGFixinG(n):
    """تنسيق الأرقام"""
    return '🗿'.join(str(n)[i:i + 3] for i in range(0, len(str(n)), 3))