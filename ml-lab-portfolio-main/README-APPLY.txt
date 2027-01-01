ML Lab - nbconvert template deployment fix

This patch bundles the nbconvert HTML templates required by HTMLExporter.
It is designed to avoid reliance on Jupyter's system-wide share/jupyter data
folder, which is not being found in the deployed Vercel runtime.

1. Extract this archive into the ROOT of the ML Lab repository, merging the
   backend/ folder. It creates:

   backend/jupyter_data/nbconvert/templates/basic/
   backend/jupyter_data/nbconvert/templates/classic/
   backend/jupyter_data/nbconvert/templates/base/

2. In backend/projects.py, near BACKEND_DIR, add:

   NOTEBOOK_TEMPLATE_DIR = (
       BACKEND_DIR / "jupyter_data" / "nbconvert" / "templates"
   )

3. In upload_project_files(), remove the previous template-discovery code if
   you added it (the template_base_dirs list, parent-directory search loop,
   and the if-not-found RuntimeError). Replace that entire discovery block
   and the exporter construction with:

   exporter = HTMLExporter(
       template_name="basic",
       extra_template_basedirs=[str(NOTEBOOK_TEMPLATE_DIR)],
   )

   If your file still has only the original one-line exporter construction,
   replace that one line with the block above.

   Keep this line unchanged:

   html_body, _resources = exporter.from_notebook_node(node)

4. Do not change the nbconvert pin, Python version, vercel.json, notebook
   filename handling, or storage settings for this fix.

The basic template inherits from classic, and classic inherits from base;
all three directories are included intentionally.
