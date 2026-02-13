import sys
import os
# Add backend to path
sys.path.append(os.path.abspath("c:/Users/jaish/OneDrive/Desktop/charan_web/backend"))

try:
    from app.models.content import Module, Topic, TopicBlock
    from app.schemas import ModuleOut, TopicOut
    from app.routers import admin, user
    print("Backend import successful")
except Exception as e:
    print(f"Import failed: {e}")
    import traceback
    traceback.print_exc()
