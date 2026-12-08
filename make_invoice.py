from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.section import WD_SECTION
from pathlib import Path

out = Path(r'C:\Users\LOQ\Downloads\orgtecno\Invoice_TechnoPlus_Website_Development.docx')
doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(.55); sec.bottom_margin = Inches(.55); sec.left_margin = Inches(.72); sec.right_margin = Inches(.72)

ink = '242424'; muted = '6D6D6D'; accent = 'C5B8A5'; pale = 'F4F1EC'; white = 'FFFFFF'
styles = doc.styles
styles['Normal'].font.name = 'Aptos'; styles['Normal'].font.size = Pt(10); styles['Normal'].font.color.rgb = RGBColor.from_string(ink)
styles['Normal'].paragraph_format.space_after = Pt(5)

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr(); shd = OxmlElement('w:shd'); shd.set(qn('w:fill'), fill); tcPr.append(shd)
def margins(cell, top=90, start=120, bottom=90, end=120):
    tc = cell._tc; tcPr = tc.get_or_add_tcPr(); m = OxmlElement('w:tcMar')
    for tag,val in [('top',top),('start',start),('bottom',bottom),('end',end)]:
        node=OxmlElement(f'w:{tag}'); node.set(qn('w:w'),str(val)); node.set(qn('w:type'),'dxa'); m.append(node)
    tcPr.append(m)
def border_bottom(cell, color='E2DED7', size='6'):
    tcPr=cell._tc.get_or_add_tcPr(); borders=tcPr.first_child_found_in('w:tcBorders')
    if borders is None: borders=OxmlElement('w:tcBorders'); tcPr.append(borders)
    edge=OxmlElement('w:bottom'); edge.set(qn('w:val'),'single'); edge.set(qn('w:sz'),size); edge.set(qn('w:color'),color); borders.append(edge)
def set_cell_text(cell, text, bold=False, color=ink, size=10, align=None):
    cell.text=''; p=cell.paragraphs[0]
    if align is not None: p.alignment=align
    p.paragraph_format.space_after=Pt(0); p.paragraph_format.space_before=Pt(0)
    run=p.add_run(text); run.bold=bold; run.font.name='Aptos'; run.font.size=Pt(size); run.font.color.rgb=RGBColor.from_string(color)
    cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
    margins(cell)

# Header identity and invoice title
p=doc.add_paragraph(); p.paragraph_format.space_after=Pt(2)
r=p.add_run('TECHNO PLUS ASSOCIATES'); r.bold=True; r.font.name='Aptos Display'; r.font.size=Pt(11); r.font.color.rgb=RGBColor.from_string(ink)
p=doc.add_paragraph(); p.paragraph_format.space_after=Pt(11)
r=p.add_run('WEBSITE DESIGN & DEVELOPMENT'); r.font.name='Aptos'; r.font.size=Pt(8); r.font.color.rgb=RGBColor.from_string(muted)

t=doc.add_table(rows=1, cols=2); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False; t.columns[0].width=Inches(3.9); t.columns[1].width=Inches(2.8)
set_cell_text(t.cell(0,0),'INVOICE',True,ink,24)
set_cell_text(t.cell(0,1),'Invoice No.  [Add invoice number]\nInvoice Date  30 October 2026\nPayment Due  [Add due date]',False,muted,9,WD_ALIGN_PARAGRAPH.RIGHT)

p=doc.add_paragraph(); p.paragraph_format.space_before=Pt(13); p.paragraph_format.space_after=Pt(3)
r=p.add_run('BILLING DETAILS'); r.bold=True; r.font.size=Pt(8); r.font.color.rgb=RGBColor.from_string(muted)
t=doc.add_table(rows=1, cols=2); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False; t.columns[0].width=Inches(3.35); t.columns[1].width=Inches(3.35)
set_cell_text(t.cell(0,0),'FROM\n[Your name / business name]\n[Address]\n[Phone / email]',False,ink,9)
set_cell_text(t.cell(0,1),'BILL TO\n[Client company / contact name]\n[Client address]\n[Client email]',False,ink,9)
for c in t.rows[0].cells: shade(c,pale)

p=doc.add_paragraph(); p.paragraph_format.space_before=Pt(15); p.paragraph_format.space_after=Pt(6)
r=p.add_run('Website project services'); r.bold=True; r.font.size=Pt(12); r.font.color.rgb=RGBColor.from_string(ink)
items=[('UI/UX Design',2500),('Frontend Development (React)',4000),('Backend Development & API Integration',3000),('CMS Admin Panel Development',3500),('SEO Setup & Optimization',2000),('Testing & Bug Fixes',1000),('Deployment & Configuration',1430)]
t=doc.add_table(rows=1, cols=2); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False; t.columns[0].width=Inches(5.05); t.columns[1].width=Inches(1.65)
for i,txt in enumerate(['Service','Amount (INR)']):
    set_cell_text(t.cell(0,i),txt,True,white,9,WD_ALIGN_PARAGRAPH.RIGHT if i else WD_ALIGN_PARAGRAPH.LEFT); shade(t.cell(0,i),ink)
for name,amount in items:
    cells=t.add_row().cells
    set_cell_text(cells[0],name,False,ink,10)
    set_cell_text(cells[1],f'₹{amount:,.2f}',False,ink,10,WD_ALIGN_PARAGRAPH.RIGHT)
    for c in cells: border_bottom(c)

p=doc.add_paragraph(); p.paragraph_format.space_before=Pt(8); p.paragraph_format.space_after=Pt(0); p.alignment=WD_ALIGN_PARAGRAPH.RIGHT
r=p.add_run('TOTAL DUE     '); r.bold=True; r.font.size=Pt(11); r.font.color.rgb=RGBColor.from_string(ink)
r=p.add_run('₹17,430.00'); r.bold=True; r.font.size=Pt(18); r.font.color.rgb=RGBColor.from_string(ink)

p=doc.add_paragraph(); p.paragraph_format.space_before=Pt(13); p.paragraph_format.space_after=Pt(2)
r=p.add_run('Payment details'); r.bold=True; r.font.size=Pt(9); r.font.color.rgb=RGBColor.from_string(ink)
p=doc.add_paragraph('Payment method: [Add UPI / bank transfer details]\nGST / tax: [Add applicable tax details, if any]')
p.paragraph_format.space_after=Pt(4)
for run in p.runs: run.font.size=Pt(9); run.font.color.rgb=RGBColor.from_string(muted)
p=doc.add_paragraph('Thank you for your business.')
p.paragraph_format.space_before=Pt(8); p.paragraph_format.space_after=Pt(0)
p.runs[0].italic=True; p.runs[0].font.size=Pt(9); p.runs[0].font.color.rgb=RGBColor.from_string(muted)

# Small footer with helpful fill-before-sending note
footer=sec.footer.paragraphs[0]; footer.alignment=WD_ALIGN_PARAGRAPH.CENTER
rr=footer.add_run('Please complete the bracketed billing and payment fields before sending.'); rr.font.name='Aptos'; rr.font.size=Pt(8); rr.font.color.rgb=RGBColor.from_string(muted)

doc.core_properties.title='Website Design and Development Invoice'
doc.core_properties.subject='Invoice for website design, development, CMS, SEO, testing, and deployment services'
doc.core_properties.author=''
doc.save(out)
print(out)
