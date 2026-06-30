from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml.ns import qn
from pptx.oxml import parse_xml

W=Inches(13.33); H=Inches(7.5)
C_BG=RGBColor(0x0A,0x0F,0x1E); C_CARD=RGBColor(0x0F,0x17,0x2A); C_CARD2=RGBColor(0x1E,0x29,0x3B)
C_BLUE=RGBColor(0x3B,0x82,0xF6); C_PURPLE=RGBColor(0x8B,0x5C,0xF6); C_INDIGO=RGBColor(0x63,0x66,0xF1)
C_CYAN=RGBColor(0x06,0xB6,0xD4); C_TEAL=RGBColor(0x14,0xB8,0xA6); C_GREEN=RGBColor(0x10,0xB9,0x81)
C_RED=RGBColor(0xEF,0x44,0x44); C_AMBER=RGBColor(0xF5,0x9E,0x0B); C_WHITE=RGBColor(0xF8,0xFA,0xFC)
C_MUTED=RGBColor(0x94,0xA3,0xB8); C_VIOLET=RGBColor(0xA7,0x8B,0xFA)
C_GRN_LT=RGBColor(0x6E,0xE7,0xB7); C_RED_LT=RGBColor(0xFC,0xA5,0xA5)
C_AMB_LT=RGBColor(0xFC,0xD3,0x4D); C_CYN_LT=RGBColor(0x67,0xE8,0xF9)

def blank(prs): return prs.slides.add_slide(prs.slide_layouts[6])
def bg_slide(sl,c): f=sl.background.fill; f.solid(); f.fore_color.rgb=c

def grad(sl,l,t,w,h,c1,c2,ang=135):
    sh=sl.shapes.add_shape(1,l,t,w,h); sh.line.fill.background()
    sp=sh._element; pr=sp.find(qn("p:spPr"))
    h1="%02X%02X%02X"%c1; h2="%02X%02X%02X"%c2; a=int(ang*60000)
    pr.insert(0,parse_xml('<a:gradFill xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" rotWithShape="1"><a:gsLst><a:gs pos="0"><a:srgbClr val="'+h1+'"/></a:gs><a:gs pos="100000"><a:srgbClr val="'+h2+'"/></a:gs></a:gsLst><a:lin ang="'+str(a)+'" scaled="0"/></a:gradFill>'))
    return sh

def rnd(sl,l,t,w,h,fc=None,lc=None,lw=Pt(0.75),rr=None):
    sh=sl.shapes.add_shape(1,l,t,w,h)
    if fc: sh.fill.solid(); sh.fill.fore_color.rgb=fc
    else: sh.fill.background()
    if lc: sh.line.color.rgb=lc; sh.line.width=lw
    else: sh.line.fill.background()
    if rr:
        sp=sh._element; pr=sp.find(qn("p:spPr")); pg=pr.find(qn("a:prstGeom"))
        if pg is not None: pr.remove(pg)
        pr.insert(0,parse_xml('<a:prstGeom xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" prst="roundRect"><a:avLst><a:gd name="adj" fmla="val '+str(rr)+'"/></a:avLst></a:prstGeom>'))
    return sh

def circ(sl,l,t,w,h,fc=None,lc=None,lw=Pt(1)):
    sh=sl.shapes.add_shape(9,l,t,w,h)
    if fc: sh.fill.solid(); sh.fill.fore_color.rgb=fc
    else: sh.fill.background()
    if lc: sh.line.color.rgb=lc; sh.line.width=lw
    else: sh.line.fill.background()
    return sh

def tb(sl,txt,l,t,w,h,fn="Calibri",fs=Pt(14),fc=C_WHITE,bold=False,italic=False,al=PP_ALIGN.LEFT,wrap=True):
    bx=sl.shapes.add_textbox(l,t,w,h); tf=bx.text_frame; tf.word_wrap=wrap
    p=tf.paragraphs[0]; p.alignment=al; r=p.add_run(); r.text=txt
    r.font.name=fn; r.font.size=fs; r.font.color.rgb=fc; r.font.bold=bold; r.font.italic=italic
    return bx

def hdr(sl,n,title):
    rnd(sl,Inches(0.4),Inches(0.38),W-Inches(0.8),Pt(1),fc=C_CARD2)
    tb(sl,"TRUSTCHAIN AI  |  "+title,Inches(0.5),Inches(0.1),Inches(8),Inches(0.35),fs=Pt(9),fc=C_MUTED,bold=True)
    tb(sl,"0"+str(n)+" / 06",W-Inches(1.5),Inches(0.1),Inches(1.3),Inches(0.35),fs=Pt(9),fc=C_MUTED,al=PP_ALIGN.RIGHT)

def member_card(sl,l,t,name,role,bg_c,bc):
    rnd(sl,l,t,Inches(2.45),Inches(0.72),fc=bg_c,lc=bc,rr=6000)
    tb(sl,name,l+Inches(0.12),t+Inches(0.08),Inches(2.3),Inches(0.32),fs=Pt(11),fc=C_WHITE,bold=True)
    tb(sl,role,l+Inches(0.12),t+Inches(0.4),Inches(2.3),Inches(0.24),fs=Pt(8),fc=bc,bold=True)

def s1(prs):
    sl=blank(prs); bg_slide(sl,C_BG)
    grad(sl,0,0,W,H,(0x1E,0x1B,0x4B),(0x0A,0x0F,0x1E))
    hdr(sl,1,"ARMORIQ HACKATHON PRESENTATION")
    rnd(sl,Inches(0.5),Inches(0.55),Inches(4.4),Inches(0.33),fc=RGBColor(0x1A,0x15,0x40),lc=RGBColor(0x4C,0x4A,0x8A),rr=20000)
    tb(sl,"NATIONAL HACKATHON 2025  |  AI + SECURITY TRACK",Inches(0.56),Inches(0.56),Inches(4.3),Inches(0.31),fs=Pt(8),fc=C_VIOLET,bold=True)
    tb(sl,"TrustChain",Inches(0.5),Inches(0.98),Inches(6.8),Inches(1.32),fs=Pt(72),fc=C_BLUE,bold=True)
    tb(sl,"AI",Inches(0.5),Inches(2.26),Inches(3),Inches(0.72),fs=Pt(52),fc=C_MUTED,bold=True)
    tb(sl,"Secure Multi-Agent Research Pipeline with",Inches(0.5),Inches(3.06),Inches(6),Inches(0.36),fs=Pt(15),fc=C_MUTED)
    tb(sl,"Cryptographic Delegation using ArmorIQ",Inches(0.5),Inches(3.4),Inches(6),Inches(0.36),fs=Pt(15),fc=C_WHITE,bold=True)
    rnd(sl,Inches(0.5),Inches(3.88),Pt(3),Inches(0.3),fc=C_CYAN)
    tb(sl,'"Building Trust into Autonomous Intelligence."',Inches(0.65),Inches(3.88),Inches(5.8),Inches(0.3),fn="Courier New",fs=Pt(11),fc=C_CYAN)
    # Hackathon chip
    rnd(sl,Inches(0.5),Inches(4.3),Inches(2.7),Inches(0.38),fc=C_CARD,lc=C_CARD2,rr=8000)
    tb(sl,"  HackAI National 2025",Inches(0.52),Inches(4.32),Inches(2.66),Inches(0.34),fs=Pt(10.5),fc=C_MUTED)
    # Team header
    tb(sl,"TEAM",Inches(0.5),Inches(4.82),Inches(1),Inches(0.26),fs=Pt(8),fc=C_MUTED,bold=True)
    # Member cards
    member_card(sl,Inches(0.5),Inches(5.12),"Vasu Chowdary","CAPTAIN",RGBColor(0x10,0x0E,0x2A),C_VIOLET)
    member_card(sl,Inches(3.1),Inches(5.12),"Moulica Chowdary","MEMBER",RGBColor(0x04,0x18,0x24),C_CYAN)
    tb(sl,"CipherForge",Inches(0.5),Inches(5.94),Inches(2),Inches(0.26),fs=Pt(9),fc=C_MUTED)
    # Right illustration
    cx=Inches(10.5); cy=Inches(3.5)
    for r_in,lc_c in [(1.6,C_INDIGO),(1.05,C_PURPLE)]:
        circ(sl,cx-Inches(r_in),cy-Inches(r_in),Inches(r_in*2),Inches(r_in*2),lc=lc_c,lw=Pt(0.6))
    hub=circ(sl,cx-Inches(0.72),cy-Inches(0.72),Inches(1.44),Inches(1.44),fc=C_INDIGO,lc=RGBColor(0x81,0x8C,0xF8))
    htf=hub.text_frame; htf.word_wrap=True
    hp=htf.paragraphs[0]; hp.alignment=PP_ALIGN.CENTER
    hr=hp.add_run(); hr.text="ArmorIQ"; hr.font.size=Pt(10); hr.font.bold=True; hr.font.color.rgb=C_WHITE; hr.font.name="Calibri"
    hp2=htf.add_paragraph(); hp2.alignment=PP_ALIGN.CENTER
    hr2=hp2.add_run(); hr2.text="TRUST ENGINE"; hr2.font.size=Pt(7); hr2.font.color.rgb=C_VIOLET; hr2.font.name="Calibri"
    for lbl,ax,ay,ac in [("Planner",cx-Inches(0.45),cy-Inches(1.88),C_BLUE),
                          ("Research",cx+Inches(1.2),cy+Inches(0.92),C_PURPLE),
                          ("Analysis",cx-Inches(1.84),cy+Inches(0.92),C_CYAN),
                          ("Report",cx+Inches(0.85),cy-Inches(1.28),C_TEAL),
                          ("User",cx-Inches(1.32),cy-Inches(1.28),C_BLUE)]:
        ag=circ(sl,ax,ay,Inches(0.78),Inches(0.78),fc=ac,lc=ac)
        atf=ag.text_frame; atf.word_wrap=True
        ap=atf.paragraphs[0]; ap.alignment=PP_ALIGN.CENTER
        ar=ap.add_run(); ar.text=lbl; ar.font.size=Pt(8); ar.font.bold=True; ar.font.color.rgb=C_WHITE; ar.font.name="Calibri"
    return sl

def s2(prs):
    sl=blank(prs); bg_slide(sl,C_BG)
    grad(sl,0,0,W,H,(0x18,0x06,0x06),(0x0A,0x0F,0x1E))
    hdr(sl,2,"PROBLEM STATEMENT")
    tb(sl,"The Trust Problem",Inches(0.5),Inches(0.52),Inches(6.5),Inches(0.58),fs=Pt(36),fc=C_BLUE,bold=True)
    tb(sl,"in Multi-Agent AI",Inches(0.5),Inches(1.08),Inches(6.5),Inches(0.52),fs=Pt(36),fc=C_WHITE,bold=True)
    probs=[("Unrestricted Delegation","Agents delegate without scoped authorization, unlimited permissions by default."),
           ("Permission Escalation","Sub-agents silently exceed intended permissions, taking unauthorized actions."),
           ("No Cryptographic Proof","Zero verification of who authorized what, any agent can claim false authority."),
           ("No Audit Trail","Impossible to trace which agent performed which action, forensic investigation futile."),
           ("Identity Ambiguity","In multi-agent chains, no reliable way to know who executes critical tasks.")]
    for i,(ti,de) in enumerate(probs):
        y=Inches(1.72)+i*Inches(0.88)
        rnd(sl,Inches(0.5),y,Inches(6.2),Inches(0.78),fc=RGBColor(0x1A,0x06,0x06),lc=RGBColor(0x46,0x0E,0x0E),rr=7000)
        tb(sl,ti,Inches(0.72),y+Inches(0.05),Inches(5.4),Inches(0.28),fs=Pt(11),fc=C_WHITE,bold=True)
        tb(sl,de,Inches(0.72),y+Inches(0.32),Inches(5.4),Inches(0.4),fs=Pt(9.5),fc=C_MUTED)
    rnd(sl,Inches(0.5),Inches(6.28),Inches(6.2),Inches(0.54),fc=RGBColor(0x1F,0x06,0x06),lc=C_RED,rr=6000)
    rnd(sl,Inches(0.5),Inches(6.28),Pt(3),Inches(0.54),fc=C_RED)
    tb(sl,'"Trust disappears once an AI agent delegates work."',Inches(0.66),Inches(6.33),Inches(5.9),Inches(0.44),fs=Pt(11),fc=C_RED_LT,italic=True)
    rx=Inches(7.1); ry=Inches(0.52)
    tb(sl,"UNVERIFIED DELEGATION CHAIN",rx,ry,Inches(5.85),Inches(0.28),fs=Pt(8),fc=C_MUTED,bold=True,al=PP_ALIGN.CENTER)
    rnd(sl,rx+Inches(1.88),ry+Inches(0.32),Inches(2.0),Inches(0.5),fc=C_CARD,lc=C_MUTED,rr=5000)
    tb(sl,"USER  |  Sends Request",rx+Inches(1.9),ry+Inches(0.34),Inches(1.96),Inches(0.46),fs=Pt(8),fc=C_MUTED,al=PP_ALIGN.CENTER)
    rnd(sl,rx+Inches(2.76),ry+Inches(0.82),Pt(2),Inches(0.28),fc=C_RED)
    rnd(sl,rx+Inches(1.68),ry+Inches(1.1),Inches(2.44),Inches(0.5),fc=RGBColor(0x1A,0x06,0x06),lc=C_RED,rr=5000)
    tb(sl,"PLANNER AGENT  |  Unverified",rx+Inches(1.7),ry+Inches(1.12),Inches(2.4),Inches(0.46),fs=Pt(8),fc=C_RED_LT,al=PP_ALIGN.CENTER)
    rnd(sl,rx+Inches(0.58),ry+Inches(1.6),Inches(4.64),Pt(2),fc=C_CARD2)
    for fx in [Inches(0.58),Inches(2.1),Inches(3.62)]:
        rnd(sl,rx+fx+Inches(0.35),ry+Inches(1.62),Pt(2),Inches(0.28),fc=C_RED)
    for i,sa in enumerate(["Research / Unchecked","Analysis / Hidden","Report / Exceeds"]):
        sx=rx+Inches(0.2)+i*Inches(1.86)
        rnd(sl,sx,ry+Inches(1.9),Inches(1.66),Inches(0.52),fc=RGBColor(0x1A,0x06,0x06),lc=C_RED,rr=5000)
        tb(sl,sa,sx+Inches(0.04),ry+Inches(1.92),Inches(1.58),Inches(0.48),fs=Pt(7.5),fc=C_RED_LT,al=PP_ALIGN.CENTER)
    rnd(sl,rx+Inches(0.2),ry+Inches(2.85),Inches(5.44),Inches(0.52),fc=RGBColor(0x18,0x04,0x04),lc=RGBColor(0x5C,0x0E,0x0E),rr=5000)
    tb(sl,"NO AUDIT TRAIL - Who did what? Impossible to know.",rx+Inches(0.22),ry+Inches(2.88),Inches(5.4),Inches(0.46),fs=Pt(9),fc=C_RED_LT,al=PP_ALIGN.CENTER)
    tb(sl,"SECURITY RISK LEVEL",rx+Inches(0.2),ry+Inches(3.5),Inches(5.44),Inches(0.28),fs=Pt(8),fc=C_MUTED,bold=True,al=PP_ALIGN.CENTER)
    rnd(sl,rx+Inches(0.2),ry+Inches(3.8),Inches(5.44),Inches(0.2),fc=C_CARD2,rr=3000)
    grad(sl,rx+Inches(0.2),ry+Inches(3.8),Inches(4.9),Inches(0.2),(0xEF,0x44,0x44),(0xB9,0x1C,0x1C),ang=0)
    tb(sl,"90%  CRITICAL",rx+Inches(4.2),ry+Inches(3.77),Inches(1.44),Inches(0.26),fs=Pt(8),fc=C_RED,bold=True)
    return sl

def s3(prs):
    sl=blank(prs); bg_slide(sl,C_BG)
    grad(sl,0,0,W,H,(0x0E,0x0C,0x28),(0x0A,0x0F,0x1E))
    hdr(sl,3,"ARCHITECTURE")
    tb(sl,"How TrustChain AI Works",Inches(0.5),Inches(0.52),Inches(6.5),Inches(0.58),fs=Pt(34),fc=C_BLUE,bold=True)
    tb(sl,"Every delegation is verified, scoped, and traceable.",Inches(0.5),Inches(1.14),Inches(6.2),Inches(0.34),fs=Pt(11),fc=C_MUTED)
    nodes=[("User","Submits research request with policy constraints",C_BLUE,RGBColor(0x0A,0x1E,0x38)),
           ("Planner Agent","Breaks task into subtasks, creates execution plan",C_PURPLE,RGBColor(0x16,0x0C,0x36)),
           ("Research Agent","Gathers data within ArmorIQ-scoped boundaries",C_CYAN,RGBColor(0x04,0x18,0x24)),
           ("Analysis Agent","Processes data, verified delegation token required",C_GREEN,RGBColor(0x04,0x18,0x0E)),
           ("Report Agent","Synthesizes final report, full audit log attached",C_AMBER,RGBColor(0x1E,0x12,0x02)),
           ("Final Research Report","Cryptographically signed, fully traceable output",C_INDIGO,RGBColor(0x0E,0x0E,0x2C))]
    for i,(ti,de,clr,bgc) in enumerate(nodes):
        y=Inches(1.56)+i*Inches(0.82)
        if i>0: rnd(sl,Inches(0.72),y-Inches(0.18),Pt(2),Inches(0.16),fc=C_PURPLE)
        rnd(sl,Inches(0.5),y,Inches(6.2),Inches(0.66),fc=bgc,lc=clr,rr=6000)
        tb(sl,ti,Inches(0.72),y+Inches(0.06),Inches(5.4),Inches(0.28),fs=Pt(11),fc=clr,bold=True)
        tb(sl,de,Inches(0.72),y+Inches(0.32),Inches(5.4),Inches(0.28),fs=Pt(8.5),fc=C_MUTED)
    hx=Inches(7.5); hy=Inches(0.55); hw=Inches(5.5); hh=Inches(6.7)
    hc=hx+hw/2; hy2=hy+hh/2-Inches(0.3)
    circ(sl,hc-Inches(1.35),hy2-Inches(1.35),Inches(2.7),Inches(2.7),fc=RGBColor(0x0E,0x0E,0x2A),lc=RGBColor(0x30,0x30,0x70))
    hub=circ(sl,hc-Inches(1.05),hy2-Inches(1.05),Inches(2.1),Inches(2.1),fc=C_INDIGO,lc=RGBColor(0x81,0x8C,0xF8))
    htf=hub.text_frame; htf.word_wrap=True
    hp=htf.paragraphs[0]; hp.alignment=PP_ALIGN.CENTER
    hr=hp.add_run(); hr.text="ArmorIQ"; hr.font.size=Pt(14); hr.font.bold=True; hr.font.color.rgb=C_WHITE; hr.font.name="Calibri"
    hp2=htf.add_paragraph(); hp2.alignment=PP_ALIGN.CENTER
    hr2=hp2.add_run(); hr2.text="TRUST ENGINE"; hr2.font.size=Pt(9); hr2.font.color.rgb=C_VIOLET; hr2.font.name="Calibri"
    for j,(m,mc,mbg) in enumerate([("capture_plan()",C_VIOLET,RGBColor(0x18,0x0C,0x30)),("delegate(scope)",C_CYN_LT,RGBColor(0x04,0x18,0x24)),("invoke(token)",C_GRN_LT,RGBColor(0x04,0x18,0x0C))]):
        my=hy2+Inches(0.1)+j*Inches(0.3)
        rnd(sl,hc-Inches(0.95),my,Inches(1.9),Inches(0.26),fc=mbg,lc=mc,rr=3000)
        tb(sl,m,hc-Inches(0.93),my+Inches(0.02),Inches(1.86),Inches(0.22),fn="Courier New",fs=Pt(7.5),fc=mc,al=PP_ALIGN.CENTER)
    for t1,t2,sx,sy,sw,sh2,sc,sbg in [("capture_plan()","Captures intent",hc-Inches(0.8),hy2-Inches(2.3),Inches(1.6),Inches(0.5),C_VIOLET,RGBColor(0x12,0x06,0x28)),
          ("Crypto Verify","Token check",hc+Inches(1.6),hy2-Inches(0.9),Inches(1.25),Inches(0.5),C_CYAN,RGBColor(0x04,0x18,0x24)),
          ("Audit Log","Immutable",hc+Inches(1.6),hy2+Inches(0.65),Inches(1.25),Inches(0.5),C_GREEN,RGBColor(0x04,0x14,0x0A)),
          ("Scoped Deleg.","Least-priv",hc-Inches(2.85),hy2+Inches(0.65),Inches(1.25),Inches(0.5),C_AMBER,RGBColor(0x20,0x12,0x04)),
          ("Human Approval","Governance",hc-Inches(2.85),hy2-Inches(0.9),Inches(1.25),Inches(0.5),C_PURPLE,RGBColor(0x16,0x08,0x28))]:
        rnd(sl,sx,sy,sw,sh2,fc=sbg,lc=sc,rr=5000)
        tb(sl,t1,sx+Inches(0.04),sy+Inches(0.03),sw-Inches(0.08),Inches(0.24),fs=Pt(7.5),fc=sc,bold=True,al=PP_ALIGN.CENTER)
        tb(sl,t2,sx+Inches(0.04),sy+Inches(0.27),sw-Inches(0.08),Inches(0.2),fs=Pt(7),fc=C_MUTED,al=PP_ALIGN.CENTER)
    rnd(sl,hx+Inches(0.25),hy+hh-Inches(0.72),hw-Inches(0.5),Inches(0.46),fc=RGBColor(0x0C,0x0C,0x28),lc=RGBColor(0x38,0x38,0x80),rr=6000)
    tb(sl,"AUTHORIZED  |  VERIFIED  |  TRACEABLE",hx+Inches(0.25),hy+hh-Inches(0.7),hw-Inches(0.5),Inches(0.42),fs=Pt(10),fc=C_VIOLET,bold=True,al=PP_ALIGN.CENTER)
    return sl

def s4(prs):
    sl=blank(prs); bg_slide(sl,C_BG)
    grad(sl,0,0,W,H,(0x04,0x16,0x16),(0x0A,0x0F,0x1E))
    hdr(sl,4,"DEMO WORKFLOW")
    tb(sl,"Secure Agent",Inches(0.5),Inches(0.52),Inches(4.2),Inches(0.55),fs=Pt(34),fc=C_WHITE,bold=True)
    tb(sl,"Execution",Inches(0.5),Inches(1.04),Inches(4.2),Inches(0.55),fs=Pt(34),fc=C_TEAL,bold=True)
    steps=[("User Request","n",C_MUTED,C_CARD,C_CARD2),
           ("Planner Creates Execution Plan","h",C_VIOLET,RGBColor(0x10,0x0E,0x2C),C_INDIGO),
           ("ArmorIQ Captures Plan","h",C_VIOLET,RGBColor(0x10,0x0E,0x2C),C_INDIGO),
           ("Research Agent Executes  [OK]","o",C_GRN_LT,RGBColor(0x04,0x16,0x0E),C_GREEN),
           ("Analysis Agent Executes  [OK]","o",C_GRN_LT,RGBColor(0x04,0x16,0x0E),C_GREEN),
           ("Unauthorized Action Attempt  [BLOCKED]","b",C_RED_LT,RGBColor(0x1E,0x04,0x04),C_RED),
           ("ArmorIQ Blocks the Action","b",C_RED_LT,RGBColor(0x1E,0x04,0x04),C_RED),
           ("Human Approval Required","h",C_VIOLET,RGBColor(0x10,0x0E,0x2C),C_INDIGO),
           ("Execution Continues  [OK]","o",C_GRN_LT,RGBColor(0x04,0x16,0x0E),C_GREEN)]
    for i,(lb,tp,fc_c,bg_c,bc_c) in enumerate(steps):
        y=Inches(1.72)+i*Inches(0.54)
        if i>0: rnd(sl,Inches(0.76),y-Inches(0.1),Pt(2),Inches(0.08),fc=C_CARD2)
        rnd(sl,Inches(0.5),y,Inches(3.9),Inches(0.46),fc=bg_c,lc=bc_c,rr=5000)
        tb(sl,lb,Inches(0.68),y+Inches(0.06),Inches(3.18),Inches(0.34),fs=Pt(10.5),fc=fc_c,bold=True)
    dx=Inches(4.6)
    rnd(sl,dx,Inches(0.52),Inches(8.38),Inches(0.62),fc=RGBColor(0x0A,0x10,0x24),lc=RGBColor(0x38,0x38,0x80),rr=8000)
    tb(sl,"ArmorIQ Dashboard  -  Security Monitor",dx+Inches(0.15),Inches(0.54),Inches(6.6),Inches(0.3),fs=Pt(13),fc=C_WHITE,bold=True)
    tb(sl,"LIVE",dx+Inches(7.5),Inches(0.64),Inches(0.8),Inches(0.24),fs=Pt(9),fc=C_GREEN,bold=True)
    for i,(v,l,vc,bgc,bcc) in enumerate([("24","Actions Verified",C_GREEN,RGBColor(0x04,0x16,0x0E),C_GREEN),("3","Actions Blocked",C_RED,RGBColor(0x1E,0x04,0x04),C_RED),("100%","Audit Coverage",C_INDIGO,RGBColor(0x0A,0x0A,0x26),C_INDIGO)]):
        sx=dx+Inches(0.1)+i*Inches(2.76)
        rnd(sl,sx,Inches(1.24),Inches(2.62),Inches(0.68),fc=bgc,lc=bcc,rr=5000)
        tb(sl,v,sx+Inches(0.05),Inches(1.26),Inches(2.52),Inches(0.38),fs=Pt(22),fc=vc,bold=True,al=PP_ALIGN.CENTER)
        tb(sl,l,sx+Inches(0.05),Inches(1.62),Inches(2.52),Inches(0.24),fs=Pt(8),fc=C_MUTED,al=PP_ALIGN.CENTER)
    for i,(ti,de,fc_c,bgc,bcc,bd,bdc) in enumerate([
        ("Authorization Verified","Research Agent - Token #A7F2",C_GRN_LT,RGBColor(0x04,0x16,0x0C),C_GREEN,"PASSED",C_GREEN),
        ("Policy Hold Triggered","Sensitive Op - Awaiting Approval",C_AMB_LT,RGBColor(0x20,0x12,0x02),C_AMBER,"HOLD",C_AMBER),
        ("Unauthorized Attempt Blocked","Scope Violation - Report Agent",C_RED_LT,RGBColor(0x1E,0x04,0x04),C_RED,"BLOCKED",C_RED),
        ("Audit Log Generated","27 events - Cryptographically signed",C_VIOLET,RGBColor(0x0A,0x0A,0x26),RGBColor(0x38,0x38,0x80),"LOGGED",C_INDIGO)]):
        ey=Inches(2.04)+i*Inches(0.82)
        rnd(sl,dx,ey,Inches(8.38),Inches(0.72),fc=bgc,lc=bcc,rr=6000)
        tb(sl,ti,dx+Inches(0.18),ey+Inches(0.05),Inches(5.8),Inches(0.28),fs=Pt(9),fc=C_MUTED,bold=True)
        tb(sl,de,dx+Inches(0.18),ey+Inches(0.33),Inches(5.8),Inches(0.3),fs=Pt(10.5),fc=fc_c,bold=True)
        rnd(sl,dx+Inches(7.2),ey+Inches(0.17),Inches(1.05),Inches(0.32),fc=RGBColor(0x08,0x08,0x18),lc=bdc,rr=4000)
        tb(sl,bd,dx+Inches(7.2),ey+Inches(0.19),Inches(1.05),Inches(0.28),fs=Pt(7.5),fc=bdc,bold=True,al=PP_ALIGN.CENTER)
    rnd(sl,dx,Inches(5.36),Inches(8.38),Inches(0.62),fc=RGBColor(0x08,0x08,0x1C),lc=RGBColor(0x28,0x28,0x50),rr=6000)
    tb(sl,"Token: eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJyZXNlYXJjaC1hZ2VudCIsInNjb3BlIjpbInJlYWQ6d2ViIl0...",dx+Inches(0.12),Inches(5.42),Inches(8.14),Inches(0.5),fn="Courier New",fs=Pt(7.5),fc=C_VIOLET)
    tb(sl,"Every agent action: Verified - Blocked if unauthorized - Logged immutably",dx,Inches(6.08),Inches(8.38),Inches(0.36),fs=Pt(9.5),fc=C_GRN_LT,bold=True,al=PP_ALIGN.CENTER)
    return sl

def s5(prs):
    sl=blank(prs); bg_slide(sl,C_BG)
    grad(sl,0,0,W,H,(0x0C,0x0A,0x26),(0x0A,0x0F,0x1E))
    hdr(sl,5,"COMPETITIVE ADVANTAGE")
    tb(sl,"Why ArmorIQ?",Inches(0.4),Inches(0.5),Inches(12.5),Inches(0.6),fs=Pt(36),fc=C_BLUE,bold=True,al=PP_ALIGN.CENTER)
    rnd(sl,Inches(0.4),Inches(1.2),Inches(5.8),Inches(0.5),fc=RGBColor(0x28,0x04,0x04),lc=C_RED,rr=8000)
    tb(sl,"  WITHOUT ArmorIQ",Inches(0.4),Inches(1.22),Inches(5.8),Inches(0.46),fs=Pt(14),fc=C_RED_LT,bold=True,al=PP_ALIGN.CENTER)
    rnd(sl,Inches(7.13),Inches(1.2),Inches(5.8),Inches(0.5),fc=RGBColor(0x04,0x18,0x0C),lc=C_GREEN,rr=8000)
    tb(sl,"  WITH ArmorIQ",Inches(7.13),Inches(1.22),Inches(5.8),Inches(0.46),fs=Pt(14),fc=C_GRN_LT,bold=True,al=PP_ALIGN.CENTER)
    vsb=circ(sl,Inches(6.1),Inches(1.28),Inches(1.1),Inches(1.1),fc=C_INDIGO)
    vstf=vsb.text_frame; vsp=vstf.paragraphs[0]; vsp.alignment=PP_ALIGN.CENTER
    vsr=vsp.add_run(); vsr.text="VS"; vsr.font.size=Pt(14); vsr.font.bold=True; vsr.font.color.rgb=C_WHITE; vsr.font.name="Calibri"
    for i,(wt,gt) in enumerate(zip(
        ["Unlimited delegation, no boundaries","Hidden agent actions, zero visibility","No authorization verification","No audit trail, untraceable operations","Critical security risk, undeployable","Fully autonomous, no human oversight","Single breach cascades everywhere"],
        ["Scoped delegation, least-privilege","Cryptographic verification of every action","Human approval for sensitive operations","Complete, immutable audit trail","Enterprise-grade security compliance","Human-in-the-loop governance","Isolated blast radius, contains breaches"])):
        ry=Inches(1.82)+i*Inches(0.65)
        rnd(sl,Inches(0.4),ry,Inches(5.8),Inches(0.55),fc=RGBColor(0x16,0x04,0x04),lc=RGBColor(0x48,0x0E,0x0E),rr=4500)
        tb(sl,wt,Inches(0.55),ry+Inches(0.1),Inches(5.6),Inches(0.35),fs=Pt(10),fc=C_RED_LT)
        rnd(sl,Inches(7.13),ry,Inches(5.8),Inches(0.55),fc=RGBColor(0x04,0x12,0x08),lc=RGBColor(0x0E,0x3E,0x1A),rr=4500)
        tb(sl,gt,Inches(7.28),ry+Inches(0.1),Inches(5.6),Inches(0.35),fs=Pt(10),fc=C_GRN_LT)
    for i,(v,l,vc,bgc) in enumerate([("99.9%","Delegation Accuracy",C_GREEN,RGBColor(0x04,0x16,0x0C)),("0ms","Auth Overhead",C_INDIGO,RGBColor(0x0A,0x0A,0x26)),("100%","Audit Coverage",C_CYAN,RGBColor(0x04,0x1E,0x26)),("SOC 2","Ready Architecture",C_AMBER,RGBColor(0x20,0x12,0x04))]):
        mx=Inches(0.5)+i*Inches(3.2)
        rnd(sl,mx,Inches(6.66),Inches(2.9),Inches(0.62),fc=bgc,lc=vc,rr=5000)
        tb(sl,v,mx+Inches(0.05),Inches(6.68),Inches(2.8),Inches(0.34),fs=Pt(20),fc=vc,bold=True,al=PP_ALIGN.CENTER)
        tb(sl,l,mx+Inches(0.05),Inches(6.98),Inches(2.8),Inches(0.26),fs=Pt(9),fc=C_MUTED,al=PP_ALIGN.CENTER)
    return sl

def s6(prs):
    sl=blank(prs); bg_slide(sl,C_BG)
    grad(sl,0,0,W,H,(0x0C,0x0A,0x26),(0x0A,0x0F,0x1E))
    grad(sl,0,Inches(5),W,Inches(2.5),(0x10,0x0E,0x2E),(0x1A,0x18,0x50),ang=90)
    hdr(sl,6,"IMPACT & CLOSING")
    tb(sl,"Why TrustChain AI?",Inches(0.4),Inches(0.5),Inches(12.5),Inches(0.6),fs=Pt(36),fc=C_BLUE,bold=True,al=PP_ALIGN.CENTER)
    for i,(ti,de) in enumerate([
        ("Cryptographic Authorization","Every delegation backed by verifiable cryptographic tokens"),
        ("Transparent Delegation","Full visibility into which agent delegated what and when"),
        ("Human-in-the-Loop","Governance layer with mandatory approval for sensitive ops"),
        ("Complete Audit Trail","Immutable, timestamped log of every agent action"),
        ("Secure AI Collaboration","Multi-agent pipelines with zero implicit trust"),
        ("Enterprise Ready","SOC 2, ISO 27001 compliant architecture"),
        ("Scalable Architecture","Horizontally scales across unlimited agent pipelines"),
        ("Production-Grade","Zero overhead auth, sub-millisecond verification")]):
        col=i%4; row=i//4
        cx2=Inches(0.4)+col*(Inches(3.1)+Inches(0.14)); cy2=Inches(1.24)+row*(Inches(1.1)+Inches(0.1))
        rnd(sl,cx2,cy2,Inches(3.1),Inches(1.1),fc=C_CARD,lc=C_CARD2,rr=7000)
        tb(sl,ti,cx2+Inches(0.12),cy2+Inches(0.1),Inches(2.86),Inches(0.32),fs=Pt(10.5),fc=C_WHITE,bold=True)
        tb(sl,de,cx2+Inches(0.12),cy2+Inches(0.48),Inches(2.86),Inches(0.52),fs=Pt(8.5),fc=C_MUTED)
    rnd(sl,Inches(1.1),Inches(3.62),Inches(11.1),Inches(0.62),fc=RGBColor(0x0C,0x0A,0x28),lc=RGBColor(0x38,0x38,0x80),rr=7000)
    tb(sl,'"Every AI action should be  Authorized.  Verifiable.  Traceable."',Inches(1.1),Inches(3.68),Inches(11.1),Inches(0.52),fs=Pt(15),fc=C_BLUE,bold=True,al=PP_ALIGN.CENTER)
    tb(sl,"Thank You",Inches(0.4),Inches(4.44),Inches(12.5),Inches(0.78),fs=Pt(52),fc=C_WHITE,bold=True,al=PP_ALIGN.CENTER)
    tb(sl,"Questions?",Inches(0.4),Inches(5.24),Inches(12.5),Inches(0.36),fs=Pt(14),fc=C_MUTED,al=PP_ALIGN.CENTER)
    # Hackathon
    rnd(sl,Inches(1.8),Inches(5.78),Inches(2.5),Inches(0.42),fc=C_CARD,lc=C_CARD2,rr=6000)
    tb(sl,"  HackAI National 2025",Inches(1.82),Inches(5.8),Inches(2.46),Inches(0.38),fs=Pt(10),fc=C_MUTED,al=PP_ALIGN.CENTER)
    # Team member cards — prominent on closing
    member_card(sl,Inches(4.8),Inches(5.74),"Vasu Chowdary","CAPTAIN  |  CipherForge",RGBColor(0x10,0x0E,0x2A),C_VIOLET)
    member_card(sl,Inches(7.5),Inches(5.74),"Moulica Chowdary","MEMBER  |  CipherForge",RGBColor(0x04,0x18,0x24),C_CYAN)
    # ArmorIQ chip
    rnd(sl,Inches(10.2),Inches(5.78),Inches(2.3),Inches(0.42),fc=RGBColor(0x12,0x0E,0x2E),lc=C_INDIGO,rr=6000)
    tb(sl,"  ArmorIQ Powered",Inches(10.22),Inches(5.8),Inches(2.26),Inches(0.38),fs=Pt(10),fc=C_VIOLET,al=PP_ALIGN.CENTER)
    return sl

prs=Presentation(); prs.slide_width=Inches(13.33); prs.slide_height=Inches(7.5)
print("Building slides...")
s1(prs); print("  1/6 Title + Team done")
s2(prs); print("  2/6 Problem done")
s3(prs); print("  3/6 Solution done")
s4(prs); print("  4/6 Demo done")
s5(prs); print("  5/6 Comparison done")
s6(prs); print("  6/6 Impact + Closing Team done")
prs.save("TrustChain_AI_Presentation.pptx")
print("\nSaved: TrustChain_AI_Presentation.pptx")
