# ===============================================
# من emotes.json و main.py
# ===============================================

import json
import random
import os
from stravex_crypto import ENCRYPTION_KEY, ENCRYPTION_IV
from squad_spam import generate_packet, create_protobuf, join_squad_by_code, leave_squad

EMOTES_FILE = "emotes.json"

def load_emotes():
    """تحميل بيانات الرقصات من ملف JSON"""
    try:
        if os.path.exists(EMOTES_FILE):
            with open(EMOTES_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
                return {item['Number']: item['Id'] for item in data if item['Number'] != 'no'}
        else:
            # بيانات افتراضية
            return {
                "1": "909000001", "2": "909000002", "3": "909000003",
                "4": "909000004", "5": "909000005", "6": "909000006",
                "7": "909000007", "8": "909000008", "9": "909000009",
                "10": "909000010"
            }
    except Exception as e:
        print(f"خطأ في تحميل الرقصات: {e}")
        return {}

EMOTE_MAP = load_emotes()

def send_emote(target_uid, emote_number, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """إرسال رقصة إلى لاعب (من main.py)"""
    emote_id = EMOTE_MAP.get(str(emote_number))
    
    if not emote_id:
        print(f"❌ رقم الرقصة {emote_number} غير موجود")
        return None
    
    fields = {
        1: 21,
        2: {
            1: 804266880,
            2: int(emote_id),
            5: {1: int(target_uid), 3: int(emote_id)}
        }
    }
    
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)

def emote_attack(target_uids, team_code, emote_number, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """هجوم بالرقصات (من main.py)"""
    def attack():
        print(f"🎭 بدء هجوم الرقصات على الفريق {team_code}")
        
        join_packet = join_squad_by_code(team_code, key, iv)
        # socket.send(join_packet)
        time.sleep(2)
        
        for i, uid in enumerate(target_uids, 1):
            emote_packet = send_emote(uid, emote_number, key, iv)
            if emote_packet:
                print(f"💃 إرسال رقصة #{emote_number} إلى اللاعب {i}")
            time.sleep(0.5)
        
        print("✅ تم إرسال جميع الرقصات")
        time.sleep(3)
        
        leave_packet = leave_squad(key=key, iv=iv)
        # socket.send(leave_packet)
        print("✅ تم مغادرة الفريق")
    
    thread = threading.Thread(target=attack)
    thread.start()
    return thread

def get_emote_list():
    """الحصول على قائمة الرقصات المتاحة"""
    return [{"number": k, "id": v} for k, v in EMOTE_MAP.items()]