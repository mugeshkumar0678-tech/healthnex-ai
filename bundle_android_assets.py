import os
import shutil
import zipfile

def bundle():
    target_dir = "android_app/app/src/main/assets/www"
    os.makedirs(target_dir, exist_ok=True)
    os.makedirs(os.path.join(target_dir, "icons"), exist_ok=True)

    # Copy HTML
    shutil.copy("static/index.html", os.path.join(target_dir, "index.html"))
    if os.path.exists("static/manifest.json"):
        shutil.copy("static/manifest.json", os.path.join(target_dir, "manifest.json"))
    if os.path.exists("static/service-worker.js"):
        shutil.copy("static/service-worker.js", os.path.join(target_dir, "service-worker.js"))

    # Copy icons
    for icon in ["icon-192.png", "icon-512.png", "icon-maskable.png"]:
        src = f"static/icons/{icon}"
        if os.path.exists(src):
            shutil.copy(src, os.path.join(target_dir, "icons", icon))

    # Also create a zip archive of the complete Android Studio Project
    zip_path = "MediSync_AI_Android_Studio_Project.zip"
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk("android_app"):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, "android_app")
                zipf.write(file_path, arcname)

    print("Android assets bundled successfully!")
    print(f"Created Android Studio ZIP Project: {os.path.abspath(zip_path)}")

if __name__ == "__main__":
    bundle()
