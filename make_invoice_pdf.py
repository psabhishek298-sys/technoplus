from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_RIGHT
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from pathlib import Path

out=Path(r'C:\Users\LOQ\Downloads\orgtecno\Invoice_TechnoPlus_Website_Development.pdf')
font_path=r'C:\Windows\Fonts\arial.ttf'; bold_path=r'C:\Windows\Fonts\arialbd.ttf'
pdfmetrics.registerFont(TTFont('Arial',font_path)); pdfmetrics.registerFont(TTFont('Arial-Bold',bold_path))
INK=colors.HexColor('#252525'); MUTED=colors.HexColor('#6D6A65'); ACCENT=colors.HexColor('#B9A88F'); PALE=colors.HexColor('#F4F1EC'); RULE=colors.HexColor('#E4E0DA')
doc=SimpleDocTemplate(str(out),pagesize=A4,rightMargin=19*mm,leftMargin=19*mm,topMargin=16*mm,bottomMargin=15*mm,title='Website Design and Development Invoice',author='')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Brand',fontName='Arial-Bold',fontSize=11,textColor=INK,leading=14,spaceAfter=1))
styles.add(ParagraphStyle(name='SubBrand',fontName='Arial',fontSize=7.5,textColor=MUTED,leading=10,tracking=1.1))
styles.add(ParagraphStyle(name='Invoice',fontName='Arial-Bold',fontSize=27,textColor=INK,leading=30))
styles.add(ParagraphStyle(name='Meta',fontName='Arial',fontSize=8.5,textColor=MUTED,leading=14,alignment=TA_RIGHT))
styles.add(ParagraphStyle(name='Label',fontName='Arial-Bold',fontSize=7.5,textColor=MUTED,leading=10,tracking=1))
styles.add(ParagraphStyle(name='Details',fontName='Arial',fontSize=9,textColor=INK,leading=14))
styles.add(ParagraphStyle(name='Section',fontName='Arial-Bold',fontSize=11,textColor=INK,leading=14,spaceAfter=6))
styles.add(ParagraphStyle(name='Cell',fontName='Arial',fontSize=9.5,textColor=INK,leading=13))
styles.add(ParagraphStyle(name='CellRight',fontName='Arial',fontSize=9.5,textColor=INK,leading=13,alignment=TA_RIGHT))
styles.add(ParagraphStyle(name='TotalLabel',fontName='Arial-Bold',fontSize=10,textColor=INK,leading=14,alignment=TA_RIGHT))
styles.add(ParagraphStyle(name='Total',fontName='Arial-Bold',fontSize=19,textColor=INK,leading=22,alignment=TA_RIGHT))
styles.add(ParagraphStyle(name='Note',fontName='Arial',fontSize=8,textColor=MUTED,leading=12))
P=lambda txt,style: Paragraph(txt,styles[style])
story=[]
story.append(P('WEBSITE DESIGN &amp; DEVELOPMENT','Brand'))
story.append(P('FREELANCE SERVICES INVOICE','SubBrand'))
story.append(Spacer(1,8*mm))
meta=P('Invoice No. &nbsp; [Add invoice number]<br/>Invoice Date &nbsp; 30 October 2026<br/>Payment Due &nbsp; [Add due date]','Meta')
head=Table([[P('INVOICE','Invoice'),meta]],colWidths=[105*mm,67*mm])
head.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),0),('TOPPADDING',(0,0),(-1,-1),0),('BOTTOMPADDING',(0,0),(-1,-1),3*mm),('LINEBELOW',(0,0),(-1,-1),.8,ACCENT)]))
story.append(head); story.append(Spacer(1,7*mm))
frombox=[P('FROM','Label'),P('[Your name / business name]<br/>[Address]<br/>[Phone / email]','Details')]
tobox=[P('BILL TO','Label'),P('Techno Plus Associates<br/>Malappuram, Kerala<br/>info@technoplus.in','Details')]
parties=Table([[frombox,tobox]],colWidths=[86*mm,86*mm])
parties.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),PALE),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),5*mm),('RIGHTPADDING',(0,0),(-1,-1),5*mm),('TOPPADDING',(0,0),(-1,-1),4*mm),('BOTTOMPADDING',(0,0),(-1,-1),4*mm)]))
story.append(parties); story.append(Spacer(1,8*mm)); story.append(P('Website project services','Section'))
items=[('UI/UX Design',2500),('Frontend Development (React)',4000),('Backend Development &amp; API Integration',3000),('CMS Admin Panel Development',3500),('SEO Setup &amp; Optimization',2000),('Testing &amp; Bug Fixes',1000),('Deployment &amp; Configuration',1430)]
data=[[P('SERVICE','Label'),P('AMOUNT (INR)','Label')]]
for name,amount in items: data.append([P(name,'Cell'),P(f'₹{amount:,.2f}','CellRight')])
t=Table(data,colWidths=[125*mm,47*mm],repeatRows=1)
t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),INK),('TEXTCOLOR',(0,0),(-1,0),colors.white),('TEXTCOLOR',(0,0),(-1,0),colors.white),('LEFTPADDING',(0,0),(-1,-1),4*mm),('RIGHTPADDING',(0,0),(-1,-1),4*mm),('TOPPADDING',(0,0),(-1,0),3*mm),('BOTTOMPADDING',(0,0),(-1,0),3*mm),('TOPPADDING',(0,1),(-1,-1),2.7*mm),('BOTTOMPADDING',(0,1),(-1,-1),2.7*mm),('LINEBELOW',(0,1),(-1,-1),.5,RULE),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('ALIGN',(1,0),(1,-1),'RIGHT')]))
story.append(t); story.append(Spacer(1,5*mm))
total=Table([[P('TOTAL DUE','TotalLabel'),P('₹17,430.00','Total')]],colWidths=[125*mm,47*mm])
total.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),4*mm),('RIGHTPADDING',(0,0),(-1,-1),4*mm),('TOPPADDING',(0,0),(-1,-1),1*mm),('BOTTOMPADDING',(0,0),(-1,-1),1*mm)]))
story.append(total); story.append(Spacer(1,6*mm))
story.append(P('PAYMENT DETAILS','Label')); story.append(Spacer(1,1.5*mm))
story.append(P('Payment method: [Add UPI / bank transfer details]<br/>GST / tax: [Add applicable tax details, if any]','Note'))
story.append(Spacer(1,4*mm)); story.append(P('Thank you for your business.','Note'))
def footer(canvas,doc):
    canvas.saveState(); canvas.setStrokeColor(RULE); canvas.setLineWidth(.5); canvas.line(19*mm,11*mm,A4[0]-19*mm,11*mm)
    canvas.setFont('Arial',7); canvas.setFillColor(MUTED); canvas.drawCentredString(A4[0]/2,7*mm,'Complete the bracketed billing and payment fields before sending.')
    canvas.restoreState()
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(out)

