import os
import shutil
import zipfile

def bundle():
    target_dir = "android_app/app/src/main/assets/www"
    os.makedirs(target_dir, exist_ok=True)
    shutil.copy2("static/index.html", os.path.join(target_dir, "index.html"))
    shutil.copytree("static", os.path.join(target_dir, "static"), dirs_exist_ok=True)

    # Also create a zip archive of the complete Android Studio Project
    zip_path = "MediSync_AI_Android_Studio_Project.zip"
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk("android_app"):
            dirs[:] = [directory for directory in dirs if directory not in {".gradle", "build", "__pycache__"}]
            for file in files:
                if file == "local.properties":
                    continue
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, "android_app")
                zipf.write(file_path, arcname)

    print("Android assets bundled successfully!")
    print(f"Created Android Studio ZIP Project: {os.path.abspath(zip_path)}")

if __name__ == "__main__":
    bundle()
