import pathlib, re, sys

BASE = pathlib.Path('/home/ggames/Documentos/sarh-react-v18-main')
SRC = BASE / 'src'

# -----------------------------------------------------------------------------
# 1️⃣ Create a generic service file for each feature (except those that already exist)
# -----------------------------------------------------------------------------
FEATURES = [
    'plant', 'point', 'position', 'transformation', 'user',
    'organization', 'suborganizational', 'planthistory',
    'plant-report', 'role', 'sidebar'
]

def create_service(feature: str):
    services_dir = SRC / 'services'
    services_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{feature}Service.ts"
    path = services_dir / filename
    if path.exists():
        return
    # Basic CRUD skeleton – can be extended later
    capital = feature.replace('-', '').title()
    content = (
        "import api from '@/api/api.axios';\n\n"
        f"export const fetchAll{capital} = () => api.get('/{feature}/all');\n"
        f"export const create{capital} = (payload: any) => api.post('/{feature}', payload);\n"
        f"export const update{capital} = (id: number, payload: any) => api.put(`/{feature}/${{id}}`, payload);\n"
        f"export const delete{capital} = (id: number) => api.delete(`/{feature}/${{id}}`);\n"
    )
    path.write_text(content, encoding='utf-8')
    print(f'Created service {filename}')

# -----------------------------------------------------------------------------
# 2️⃣ Update every thunk to import its service and replace axios calls
# -----------------------------------------------------------------------------
def update_thunk(thunk_path: pathlib.Path):
    txt = thunk_path.read_text(encoding='utf-8')
    # Determine feature name from folder hierarchy (first part after src)
    parts = thunk_path.relative_to(SRC).parts
    if len(parts) < 2:
        return
    feature = parts[0]
    service_name = f"{feature}Service"
    import_line = f"import * as {service_name} from '@/services/{service_name}';\n"
    if import_line not in txt:
        txt = import_line + txt
    # Simple regex replacements – keep original args where possible
    txt = re.sub(r'axiosWithAuth\\.get\\(([^)]+)\\)', rf'{service_name}.fetchAll{feature.replace("-", "").title()}()', txt)
    txt = re.sub(r'axiosWithAuth\\.post\\(([^,]+),\\s*([^\\)]+)\\)', rf'{service_name}.create{feature.replace("-", "").title()}(\2)', txt)
    txt = re.sub(r'axiosWithAuth\\.put\\(([^,]+),\\s*([^\\)]+)\\)', rf'{service_name}.update{feature.replace("-", "").title()}(\1, \2)', txt)
    txt = re.sub(r'axiosWithAuth\\.delete\\(([^)]+)\\)', rf'{service_name}.delete{feature.replace("-", "").title()}(\1)', txt)
    thunk_path.write_text(txt, encoding='utf-8')
    print(f'Updated thunk {thunk_path.relative_to(BASE)}')

# -----------------------------------------------------------------------------
# 3️⃣ Memoize functional components (wrap default export with React.memo)
# -----------------------------------------------------------------------------
def memoize_component(file_path: pathlib.Path):
    txt = file_path.read_text(encoding='utf-8')
    # Only act on files that have a default export of a named component
    match = re.search(r'export\s+default\s+(\w+);', txt)
    if not match:
        return
    comp_name = match.group(1)
    # Ensure React import exists (required for React.memo)
    if not re.search(r'import\s+React', txt):
        txt = "import React from 'react';\n" + txt
    # Replace default export with memoized version
    txt = re.sub(rf'export\s+default\s+{comp_name};', f'export default React.memo({comp_name});', txt)
    file_path.write_text(txt, encoding='utf-8')
    print(f'Memoized {file_path.relative_to(BASE)}')

def main():
    # 1️⃣ Services
    for feat in FEATURES:
        create_service(feat)
    # 2️⃣ Thunks
    for thunk_path in SRC.rglob('*Thunk.ts'):
        update_thunk(thunk_path)
    # 3️⃣ Memoize components (pages and UI components)
    for comp_path in SRC.rglob('*.tsx'):
        # Skip generated service files, hook files, test files
        if comp_path.name.endswith('Service.ts') or comp_path.name.endswith('hook.ts') or comp_path.name.endswith('test.tsx'):
            continue
        memoize_component(comp_path)

if __name__ == '__main__':
    main()
