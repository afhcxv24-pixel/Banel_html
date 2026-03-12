# ===============================================
# من stravex_spam.py و code_command.py
# ===============================================

import time
import threading
from stravex_crypto import ENCRYPTION_KEY, ENCRYPTION_IV
from squad_spam import generate_packet, create_protobuf, join_squad_by_code, leave_squad
from room_spam import ArA_CoLor

def create_ghost_packet(target_uid, ghost_name, team_code, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """إنشاء حزمة شبح (من stravex_spam.py)"""
    fields = {
        1: 61,
        2: {
            1: int(target_uid),
            2: {
                1: int(target_uid), 2: 1159,
                3: f"[b][c][{ArA_CoLor()}]{ghost_name}",
                5: 22, 6: 20, 7: 1,
                8: {2: 1, 3: 1}, 9: 3
            },
            3: team_code
        }
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)

def send_ghost_to_squad(target_uid, ghost_name, team_code, count=50, delay=0.1, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """إرسال أشباح إلى الفريق (من code_command.py)"""
    packet = create_ghost_packet(target_uid, ghost_name, team_code, key, iv)
    
    def send_ghosts():
        for i in range(count):
            # هنا يتم إرسال الحزمة عبر socket
            print(f"👻 إرسال شبح {i+1}/{count} باسم {ghost_name}")
            time.sleep(delay)
        print(f"✅ تم إرسال {count} شبح")
    
    thread = threading.Thread(target=send_ghosts)
    thread.start()
    return thread

def ghost_attack(team_code, ghost_name, target_uid=None, count=100, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """هجوم كامل بالأشباح (من code_command.py)"""
    def attack():
        print(f"🎯 بدء هجوم الأشباح على الفريق {team_code}")
        
        # 1. الانضمام إلى الفريق
        join_packet = join_squad_by_code(team_code, key, iv)
        # socket.send(join_packet)
        time.sleep(2)
        
        # 2. إرسال الأشباح
        for i in range(count):
            ghost_packet = create_ghost_packet(target_uid or "0", ghost_name, team_code, key, iv)
            # socket.send(ghost_packet)
            if i % 10 == 0:
                print(f"👻 تم إرسال {i+1} شبح")
            time.sleep(0.05)
        
        print(f"✅ تم إرسال {count} شبح")
        time.sleep(3)
        
        # 3. مغادرة الفريق
        leave_packet = leave_squad(key=key, iv=iv)
        # socket.send(leave_packet)
        print("✅ تم مغادرة الفريق")
    
    thread = threading.Thread(target=attack)
    thread.start()
    return thread