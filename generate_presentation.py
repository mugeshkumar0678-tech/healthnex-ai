import sys
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    # 16:9 Widescreen dimensions
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_slide_layout = prs.slide_layouts[6] # blank layout

    # Color Palette Constants
    NAVY = RGBColor(10, 37, 64)        # #0A2540 - Headings & Primary brand
    DARK_BG = RGBColor(15, 23, 42)     # #0F172A - Title slide background
    BG_COLOR = RGBColor(248, 250, 252) # #F8FAFC - Light Gray Slide Canvas
    WHITE = RGBColor(255, 255, 255)    # #FFFFFF - Card Backgrounds
    TEAL = RGBColor(0, 163, 166)       # #00A3A6 - Primary Accent
    TEAL_DARK = RGBColor(13, 148, 136) # #0D9488 - Teal Dark
    BLUE = RGBColor(25, 118, 210)      # #1976D2 - Blue Accent
    BLUE_DARK = RGBColor(30, 64, 175)  # #1E40AF - Deep Blue
    TEXT_DARK = RGBColor(30, 41, 59)   # #1E293B - Body text
    TEXT_MUTED = RGBColor(100, 116, 139)# #64748B - Subtitles/captions
    BORDER_COLOR = RGBColor(226, 232, 240) # #E2E8F0 - Card Borders
    LIGHT_TEAL = RGBColor(240, 253, 250)   # #F0FDFA - Teal tint
    LIGHT_BLUE = RGBColor(239, 246, 255)   # #EFF6FF - Blue tint
    LIGHT_AMBER = RGBColor(254, 243, 199)  # #FEF3C7 - Alert tint
    AMBER_DARK = RGBColor(180, 83, 9)      # #B45309 - Alert text
    LIGHT_GREEN = RGBColor(236, 253, 245)  # #ECFDF5 - Success tint
    GREEN_DARK = RGBColor(4, 120, 87)      # #047857 - Success text

    def set_slide_background(slide, color):
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = color

    def add_header(slide, title_text, category_text="HEALTHCARE AI & PHARMACY AUTOMATION", slide_num=None):
        # Category Banner / Tag
        tag_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.45), Inches(10), Inches(0.3))
        tf_tag = tag_box.text_frame
        tf_tag.word_wrap = True
        tf_tag.margin_left = tf_tag.margin_right = tf_tag.margin_top = tf_tag.margin_bottom = 0
        p_tag = tf_tag.paragraphs[0]
        p_tag.text = category_text.upper()
        p_tag.font.size = Pt(10)
        p_tag.font.bold = True
        p_tag.font.color.rgb = TEAL_DARK
        p_tag.font.name = "Arial"

        # Main Slide Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.75), Inches(11.7), Inches(0.6))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        tf_title.margin_left = tf_title.margin_right = tf_title.margin_top = tf_title.margin_bottom = 0
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(22)
        p_title.font.bold = True
        p_title.font.color.rgb = NAVY
        p_title.font.name = "Arial"

        # Slide Number Indicator
        if slide_num:
            num_box = slide.shapes.add_textbox(Inches(11.8), Inches(0.45), Inches(0.8), Inches(0.3))
            tf_num = num_box.text_frame
            tf_num.margin_left = tf_num.margin_right = tf_num.margin_top = tf_num.margin_bottom = 0
            p_num = tf_num.paragraphs[0]
            p_num.text = f"{slide_num:02d}/16"
            p_num.font.size = Pt(11)
            p_num.font.bold = True
            p_num.font.color.rgb = TEXT_MUTED
            p_num.font.name = "Arial"
            p_num.alignment = PP_ALIGN.RIGHT

        # Subtle Accent Divider Line
        line = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.4), Inches(11.733), Inches(0.02)
        )
        line.fill.solid()
        line.fill.fore_color.rgb = BORDER_COLOR
        line.line.fill.background()

    def add_card(slide, left, top, width, height, fill_color=WHITE, border_color=BORDER_COLOR):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = fill_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(1.2)
        else:
            card.line.fill.background()
        return card

    # ==========================================
    # SLIDE 1: Title Slide (Modern Dark Navy Theme)
    # ==========================================
    s1 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s1, DARK_BG)

    # Accent visual glow cards
    top_glow = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.1))
    top_glow.fill.solid()
    top_glow.fill.fore_color.rgb = TEAL
    top_glow.line.fill.background()

    # Event Badge
    badge = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.0), Inches(4.5), Inches(0.45))
    badge.fill.solid()
    badge.fill.fore_color.rgb = RGBColor(20, 45, 75)
    badge.line.color.rgb = TEAL
    badge.line.width = Pt(1)
    tf_b = badge.text_frame
    tf_b.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_b = tf_b.paragraphs[0]
    p_b.text = "⚡ NATIONAL HEALTHTECH HACKATHON 2026"
    p_b.font.size = Pt(11)
    p_b.font.bold = True
    p_b.font.color.rgb = TEAL
    p_b.font.name = "Arial"
    p_b.alignment = PP_ALIGN.CENTER

    # Main Title
    t_box = s1.shapes.add_textbox(Inches(1.0), Inches(1.7), Inches(11.3), Inches(1.8))
    tf_t = t_box.text_frame
    tf_t.word_wrap = True
    p1 = tf_t.paragraphs[0]
    p1.text = "AI-Enabled Healthcare Management\n& Pharmacy Inventory System"
    p1.font.size = Pt(36)
    p1.font.bold = True
    p1.font.color.rgb = WHITE
    p1.font.name = "Arial"

    # Subtitle
    sub_box = s1.shapes.add_textbox(Inches(1.0), Inches(3.6), Inches(11.3), Inches(0.8))
    tf_sub = sub_box.text_frame
    tf_sub.word_wrap = True
    p_sub = tf_sub.paragraphs[0]
    p_sub.text = "An intelligent, end-to-end digital health ecosystem for Government Hospitals and Primary Healthcare Centres (PHCs) featuring 6-digit RFID/QR identification, real-time prescription sync, OCR stock ingestion, and predictive shortage analytics."
    p_sub.font.size = Pt(14)
    p_sub.font.color.rgb = RGBColor(203, 213, 225)
    p_sub.font.name = "Arial"

    # 4 Key Value Pillars (Cards on Title Slide)
    pillars = [
        ("📱 6-Digit QR / RFID", "Instant zero-friction patient lookup & digital health card"),
        ("⚡ Real-Time Sync", "Doctor-to-pharmacist live prescription dispatch in <200ms"),
        ("📄 AI OCR Ingestion", "Automated parsing of government stock challans & invoices"),
        ("📈 Shortage Predictor", "Machine learning forecast for buffer stocks & zero stockouts")
    ]
    for i, (p_title, p_desc) in enumerate(pillars):
        c_left = Inches(1.0 + i * 2.9)
        add_card(s1, c_left, Inches(4.7), Inches(2.7), Inches(1.2), fill_color=RGBColor(24, 38, 62), border_color=RGBColor(51, 65, 85))
        pbox = s1.shapes.add_textbox(c_left + Inches(0.15), Inches(4.8), Inches(2.4), Inches(1.0))
        tf_p = pbox.text_frame
        tf_p.word_wrap = True
        tf_p.margin_left = tf_p.margin_right = tf_p.margin_top = tf_p.margin_bottom = 0
        p_pt = tf_p.paragraphs[0]
        p_pt.text = p_title
        p_pt.font.size = Pt(12)
        p_pt.font.bold = True
        p_pt.font.color.rgb = RGBColor(56, 189, 248)
        p_pd = tf_p.add_paragraph()
        p_pd.text = p_desc
        p_pd.font.size = Pt(9.5)
        p_pd.font.color.rgb = RGBColor(148, 163, 184)

    # Footer Info Bar (Platform, Institution, Team)
    foot_card = add_card(s1, Inches(1.0), Inches(6.15), Inches(11.333), Inches(0.85), fill_color=RGBColor(20, 32, 54), border_color=RGBColor(51, 65, 85))
    foot_box = s1.shapes.add_textbox(Inches(1.2), Inches(6.25), Inches(11.0), Inches(0.65))
    tf_f = foot_box.text_frame
    tf_f.word_wrap = True
    p_f1 = tf_f.paragraphs[0]
    p_f1.text = "PLATFORM: MediSync AI (SwasthyaFlow PHC Suite)  |  INSTITUTION: Department of Health & Family Welfare / Smart Healthcare Initiative"
    p_f1.font.size = Pt(10.5)
    p_f1.font.bold = True
    p_f1.font.color.rgb = TEAL
    p_f2 = tf_f.add_paragraph()
    p_f2.text = "TEAM: AI Healthcare Innovators (Lead Architect, AI/ML Specialist, Full-Stack Engineer, Clinical Workflow Lead)"
    p_f2.font.size = Pt(9.5)
    p_f2.font.color.rgb = RGBColor(148, 163, 184)

    # ==========================================
    # SLIDE 2: Current Healthcare Management Challenges
    # ==========================================
    s2 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s2, BG_COLOR)
    add_header(s2, "Current Challenges in Government Hospitals & Primary Healthcare Centres", "PROBLEM CONTEXT & BOTTLENECKS", 2)

    challenges = [
        ("🚨 Extreme Patient Load & Queues", "Over 500+ daily OPD footfalls per PHC overwhelm staff. Manual paper registration causes 2 to 3 hour patient wait times and high consultation dropouts.", LIGHT_AMBER, AMBER_DARK),
        ("✍️ Illegible Handwritten Prescriptions", "Handwritten clinical notes and drug names lead to frequent Look-Alike Sound-Alike (LASA) dispensing errors and dosage misunderstandings.", LIGHT_BLUE, BLUE_DARK),
        ("📦 Fragmented Inventory & Stockouts", "Zero real-time connection between doctor prescriptions and pharmacy stock. Critical essential medicines run out unexpectedly without advance warning.", LIGHT_TEAL, TEAL_DARK),
        ("📑 Manual Paper Stock Challans", "Government medicine shipments are verified via physical paper registers and invoices, taking 45+ minutes per batch with frequent ledger discrepancies.", LIGHT_AMBER, AMBER_DARK),
        ("⏳ Zero Automated Patient Guidance", "Patients receive no digital dosage schedules, pickup queue alerts, or SMS reminders, leading to poor medication adherence in rural communities.", LIGHT_BLUE, BLUE_DARK),
        ("🔒 Clinical Oversight & Audit Gaps", "Lack of end-to-end digital timestamps makes it impossible to track prescription dispensing velocity or conduct rapid drug recall audits.", LIGHT_TEAL, TEAL_DARK)
    ]

    for i, (c_title, c_desc, bg_col, text_col) in enumerate(challenges):
        row = i // 3
        col = i % 3
        left = Inches(0.8 + col * 4.0)
        top = Inches(1.65 + row * 2.65)
        add_card(s2, left, top, Inches(3.75), Inches(2.45), fill_color=WHITE, border_color=BORDER_COLOR)
        
        # Pill header inside card
        pill = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.2), top + Inches(0.2), Inches(3.35), Inches(0.4))
        pill.fill.solid()
        pill.fill.fore_color.rgb = bg_col
        pill.line.fill.background()
        tf_pill = pill.text_frame
        tf_pill.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_pill = tf_pill.paragraphs[0]
        p_pill.text = c_title
        p_pill.font.size = Pt(11)
        p_pill.font.bold = True
        p_pill.font.color.rgb = text_col
        p_pill.font.name = "Arial"

        # Body text
        cbox = s2.shapes.add_textbox(left + Inches(0.2), top + Inches(0.7), Inches(3.35), Inches(1.6))
        tf_c = cbox.text_frame
        tf_c.word_wrap = True
        tf_c.margin_left = tf_c.margin_right = tf_c.margin_top = tf_c.margin_bottom = 0
        p_body = tf_c.paragraphs[0]
        p_body.text = c_desc
        p_body.font.size = Pt(11)
        p_body.font.color.rgb = TEXT_DARK
        p_body.font.name = "Arial"

    # ==========================================
    # SLIDE 3: Current Manual Process (Step-by-Step Bottlenecks)
    # ==========================================
    s3 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s3, BG_COLOR)
    add_header(s3, "Current Manual Process: Vulnerabilities Across the Care Pathway", "EXISTING WORKFLOW ANALYSIS", 3)

    steps_manual = [
        ("Step 1", "Patient Registration", "Physical paper token issued.\nDemographics recorded manually.\nHigh risk of duplicate IDs.", "🔴 15-30 Mins Delay"),
        ("Step 2", "Paper Medical Records", "Physical OPD slip handed to patient.\nPast medical history inaccessible.\nFrequent loss of record cards.", "🔴 Zero Historical Data"),
        ("Step 3", "Handwritten Prescriptions", "Doctor writes prescription by hand.\nNo real-time check of pharmacy stock.\nUnclear abbreviations & dosage.", "🔴 Prescribes Out-of-Stock"),
        ("Step 4", "Pharmacy Handoff", "Patient physically carries paper to counter.\nStands in long unmanaged queue.\nPaper slips easily lost or damaged.", "🔴 45-60 Mins Queue"),
        ("Step 5", "Manual Dispensing", "Pharmacist deciphers doctor handwriting.\nManual pill counting from shelves.\nHigh cognitive fatigue & error rate.", "🔴 Dispensing Errors"),
        ("Step 6", "End-of-Day Stock Ledger", "Stock subtracted via paper logbooks.\nDiscrepancies found weeks later.\nUnpredicted stockouts occur.", "🔴 Delayed Reporting")
    ]

    for i, (s_num, s_title, s_desc, s_badge) in enumerate(steps_manual):
        col = i % 3
        row = i // 3
        left = Inches(0.8 + col * 4.0)
        top = Inches(1.65 + row * 2.65)
        add_card(s3, left, top, Inches(3.75), Inches(2.45), fill_color=WHITE, border_color=BORDER_COLOR)

        # Header tag
        htag = s3.shapes.add_textbox(left + Inches(0.2), top + Inches(0.15), Inches(3.35), Inches(0.3))
        tf_h = htag.text_frame
        tf_h.margin_left = tf_h.margin_right = tf_h.margin_top = tf_h.margin_bottom = 0
        p_h = tf_h.paragraphs[0]
        p_h.text = f"{s_num.upper()}: {s_title}"
        p_h.font.size = Pt(12)
        p_h.font.bold = True
        p_h.font.color.rgb = NAVY

        # Description
        desc_box = s3.shapes.add_textbox(left + Inches(0.2), top + Inches(0.55), Inches(3.35), Inches(1.2))
        tf_d = desc_box.text_frame
        tf_d.word_wrap = True
        tf_d.margin_left = tf_d.margin_right = tf_d.margin_top = tf_d.margin_bottom = 0
        p_d = tf_d.paragraphs[0]
        p_d.text = s_desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = TEXT_DARK

        # Badge at bottom
        badge = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.2), top + Inches(1.85), Inches(3.35), Inches(0.38))
        badge.fill.solid()
        badge.fill.fore_color.rgb = LIGHT_AMBER
        badge.line.fill.background()
        tf_b = badge.text_frame
        tf_b.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_b = tf_b.paragraphs[0]
        p_b.text = s_badge
        p_b.font.size = Pt(10)
        p_b.font.bold = True
        p_b.font.color.rgb = AMBER_DARK
        p_b.alignment = PP_ALIGN.CENTER

    # ==========================================
    # SLIDE 4: Integrated Digital Healthcare Platform Overview
    # ==========================================
    s4 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s4, BG_COLOR)
    add_header(s4, "Integrated Digital Healthcare Platform Overview", "SYSTEM ARCHITECTURE & VALUE PROPOSITION", 4)

    # 3 Large Feature Columns
    cols_data = [
        ("1. SMART PATIENT IDENTIFICATION", LIGHT_TEAL, TEAL_DARK, [
            ("6-Digit Unique ID", "Instant lookup for elderly and rural patients"),
            ("RFID / NFC Smart Tap", "<0.5s touch-in at registration and clinic desk"),
            ("Dynamic 2D QR Code", "Accessible via printed card or WhatsApp"),
            ("Instant EHR Retrieval", "Access chronic conditions, allergies, and visits")
        ]),
        ("2. CLINICAL & DISPENSING SYNC", LIGHT_BLUE, BLUE_DARK, [
            ("Structured E-Prescription", "Doctor selects validated generic medicine list"),
            ("Real-Time Stock Checker", "Doctor sees live pharmacy shelf availability"),
            ("Instant WebSocket Sync", "Rx sent to pharmacy queue upon doctor signature"),
            ("Barcode Scan Dispensing", "Double-confirmation before medicine handover")
        ]),
        ("3. AI-DRIVEN BACKEND INTELLIGENCE", LIGHT_AMBER, AMBER_DARK, [
            ("AI OCR Ingestor", "Parses paper challans & vendor stock invoices"),
            ("Generic Medicine Matcher", "Fuzzy AI matching for brand-to-generic mappings"),
            ("Shortage Predictor", "Predictive stock replenishment forecasting"),
            ("Automated Notifications", "Bilingual SMS & WhatsApp dosage reminders")
        ])
    ]

    for i, (col_title, bg_col, text_col, items) in enumerate(cols_data):
        left = Inches(0.8 + i * 4.0)
        top = Inches(1.65)
        add_card(s4, left, top, Inches(3.75), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)

        # Header Badge
        hdr = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.15), top + Inches(0.15), Inches(3.45), Inches(0.45))
        hdr.fill.solid()
        hdr.fill.fore_color.rgb = bg_col
        hdr.line.fill.background()
        tf_h = hdr.text_frame
        tf_h.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_h = tf_h.paragraphs[0]
        p_h.text = col_title
        p_h.font.size = Pt(10.5)
        p_h.font.bold = True
        p_h.font.color.rgb = text_col
        p_h.alignment = PP_ALIGN.CENTER

        # Item cards inside column
        for j, (it_title, it_desc) in enumerate(items):
            item_top = top + Inches(0.75 + j * 1.1)
            add_card(s4, left + Inches(0.15), item_top, Inches(3.45), Inches(0.98), fill_color=BG_COLOR, border_color=BORDER_COLOR)
            ibox = s4.shapes.add_textbox(left + Inches(0.25), item_top + Inches(0.08), Inches(3.25), Inches(0.8))
            tf_i = ibox.text_frame
            tf_i.word_wrap = True
            tf_i.margin_left = tf_i.margin_right = tf_i.margin_top = tf_i.margin_bottom = 0
            p_it = tf_i.paragraphs[0]
            p_it.text = f"✓ {it_title}"
            p_it.font.size = Pt(11)
            p_it.font.bold = True
            p_it.font.color.rgb = NAVY
            p_id = tf_i.add_paragraph()
            p_id.text = it_desc
            p_id.font.size = Pt(9.5)
            p_id.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 5: Six-Digit Patient ID with QR and RFID/NFC
    # ==========================================
    s5 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s5, BG_COLOR)
    add_header(s5, "Six-Digit Patient Identification with QR & RFID/NFC Integration", "PATIENT IDENTITY & ACCESS LAYER", 5)

    # Left Column: The 3 Identification Modalities
    id_mods = [
        ("🔢 6-Digit Short Identifier (e.g. MED-8492)", "Human-readable, easy for rural and elderly patients to remember. Rapid 2-second verbal lookup at reception desk without searching bulky files."),
        ("📷 Dynamic 2D QR Code on Health Card", "High-density QR containing encrypted patient UUID, emergency contact, blood group, and chronic flags. Scannable via any standard USB scanner or smartphone camera."),
        ("💳 Contactless RFID / NFC Smart Card", "Zero-touch 13.56 MHz RFID tap at doctor cabin and pharmacy counter. Sub-500ms latency, works seamlessly in high-throughput OPD environments.")
    ]

    for i, (m_title, m_desc) in enumerate(id_mods):
        top = Inches(1.65 + i * 1.75)
        add_card(s5, Inches(0.8), top, Inches(6.8), Inches(1.55), fill_color=WHITE, border_color=BORDER_COLOR)
        mbox = s5.shapes.add_textbox(Inches(1.0), top + Inches(0.15), Inches(6.4), Inches(1.25))
        tf_m = mbox.text_frame
        tf_m.word_wrap = True
        tf_m.margin_left = tf_m.margin_right = tf_m.margin_top = tf_m.margin_bottom = 0
        p_mt = tf_m.paragraphs[0]
        p_mt.text = m_title
        p_mt.font.size = Pt(12)
        p_mt.font.bold = True
        p_mt.font.color.rgb = BLUE_DARK
        p_md = tf_m.add_paragraph()
        p_md.text = m_desc
        p_md.font.size = Pt(10.5)
        p_md.font.color.rgb = TEXT_DARK

    # Right Column: Visual Health Card & Verification Mockup
    card_right = add_card(s5, Inches(7.9), Inches(1.65), Inches(4.6), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    
    # Internal Smart Health Card Simulation
    shc = add_card(s5, Inches(8.2), Inches(1.9), Inches(4.0), Inches(2.3), fill_color=RGBColor(15, 23, 42), border_color=TEAL)
    shc_box = s5.shapes.add_textbox(Inches(8.4), Inches(2.05), Inches(3.6), Inches(2.0))
    tf_shc = shc_box.text_frame
    tf_shc.word_wrap = True
    p_shc1 = tf_shc.paragraphs[0]
    p_shc1.text = "NATIONAL HEALTHCARE CARD (PHC)"
    p_shc1.font.size = Pt(10)
    p_shc1.font.bold = True
    p_shc1.font.color.rgb = TEAL
    
    p_shc2 = tf_shc.add_paragraph()
    p_shc2.text = "PATIENT ID: MED-849201"
    p_shc2.font.size = Pt(16)
    p_shc2.font.bold = True
    p_shc2.font.color.rgb = WHITE

    p_shc3 = tf_shc.add_paragraph()
    p_shc3.text = "Name: Ramesh Kumar | Age/Sex: 48 / M\nBlood Group: O+ | Chronic: Type 2 Diabetes\nRFID UID: E280-1160-2000-7A89"
    p_shc3.font.size = Pt(9.5)
    p_shc3.font.color.rgb = RGBColor(203, 213, 225)

    # Verification Benefits Card
    v_box = s5.shapes.add_textbox(Inches(8.2), Inches(4.35), Inches(4.0), Inches(2.4))
    tf_v = v_box.text_frame
    tf_v.word_wrap = True
    p_vt = tf_v.paragraphs[0]
    p_vt.text = "KEY ADVANTAGES FOR RURAL PHCS"
    p_vt.font.size = Pt(11)
    p_vt.font.bold = True
    p_vt.font.color.rgb = TEAL_DARK
    
    v_points = [
        "• Offline-capable caching: Patient verified even during internet drops.",
        "• Instant medical history: Prevents adverse drug reactions.",
        "• Privacy & Consent: Zero open PII on physical card face.",
        "• Compatible with ABHA (Ayushman Bharat Health Account)."
    ]
    for pt in v_points:
        p = tf_v.add_paragraph()
        p.text = pt
        p.font.size = Pt(10)
        p.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 6: Doctor Prescription Workflow
    # ==========================================
    s6 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s6, BG_COLOR)
    add_header(s6, "Doctor Prescription Workflow: Clinical Decision Support & Real-Time Stock", "DOCTOR CONSULTATION STATION", 6)

    rx_steps = [
        ("1. Tap / Scan Patient Card", "Patient taps RFID or doctor enters 6-digit ID. Full medical profile and active allergy alerts load instantly in <0.3s.", LIGHT_BLUE, BLUE_DARK),
        ("2. Smart Generic Rx Builder", "Doctor types drug name with auto-complete. Standard NLEM generics with dosage guidelines (e.g. Paracetamol 500mg TDS x 3d).", LIGHT_TEAL, TEAL_DARK),
        ("3. Live Pharmacy Stock Check", "System flags out-of-stock or low-stock items in real-time right on the prescription screen with suggested therapeutic alternatives.", LIGHT_AMBER, AMBER_DARK),
        ("4. Clinical Decision Validation", "Automated checks for drug-drug interactions, dosage thresholds, and pediatric/geriatric safety rules before signing.", LIGHT_GREEN, GREEN_DARK),
        ("5. Digital Sign & Real-Time Dispatch", "Doctor commits prescription with 1-click digital signature. Instantly dispatched to pharmacy queue via WebSockets.", LIGHT_BLUE, BLUE_DARK)
    ]

    for i, (st_title, st_desc, bg_col, text_col) in enumerate(rx_steps):
        left = Inches(0.8 + i * 2.4)
        top = Inches(1.65)
        add_card(s6, left, top, Inches(2.25), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)

        # Step header
        sh = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.12), top + Inches(0.15), Inches(2.01), Inches(0.65))
        sh.fill.solid()
        sh.fill.fore_color.rgb = bg_col
        sh.line.fill.background()
        tf_sh = sh.text_frame
        tf_sh.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_sh = tf_sh.paragraphs[0]
        p_sh.text = st_title
        p_sh.font.size = Pt(10)
        p_sh.font.bold = True
        p_sh.font.color.rgb = text_col
        p_sh.alignment = PP_ALIGN.CENTER

        # Step description
        sbox = s6.shapes.add_textbox(left + Inches(0.15), top + Inches(0.9), Inches(1.95), Inches(4.2))
        tf_s = sbox.text_frame
        tf_s.word_wrap = True
        p_s = tf_s.paragraphs[0]
        p_s.text = st_desc
        p_s.font.size = Pt(10.5)
        p_s.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 7: Automatic Daily Patient & Prescription Tracking
    # ==========================================
    s7 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s7, BG_COLOR)
    add_header(s7, "Automatic Daily Patient & Prescription Count Tracking", "REAL-TIME OPD ANALYTICS & MONITORING", 7)

    # 4 Key Metric Cards at Top
    kpi_cards = [
        ("TOTAL OPD TODAY", "542", "+14% vs yesterday", LIGHT_BLUE, BLUE_DARK),
        ("PRESCRIPTIONS SIGNED", "518", "95.6% consultation rate", LIGHT_TEAL, TEAL_DARK),
        ("MEDICINES DISPENSED", "1,840", "Avg 3.5 items / patient", LIGHT_GREEN, GREEN_DARK),
        ("AVG PHARMACY WAIT", "3.2 min", "Down from 45 min manual", LIGHT_AMBER, AMBER_DARK)
    ]

    for i, (k_label, k_val, k_sub, bg_col, text_col) in enumerate(kpi_cards):
        left = Inches(0.8 + i * 3.0)
        top = Inches(1.65)
        add_card(s7, left, top, Inches(2.75), Inches(1.5), fill_color=WHITE, border_color=BORDER_COLOR)

        kbox = s7.shapes.add_textbox(left + Inches(0.15), top + Inches(0.1), Inches(2.45), Inches(1.3))
        tf_k = kbox.text_frame
        tf_k.word_wrap = True
        p_kl = tf_k.paragraphs[0]
        p_kl.text = k_label
        p_kl.font.size = Pt(9.5)
        p_kl.font.bold = True
        p_kl.font.color.rgb = TEXT_MUTED
        
        p_kv = tf_k.add_paragraph()
        p_kv.text = k_val
        p_kv.font.size = Pt(24)
        p_kv.font.bold = True
        p_kv.font.color.rgb = text_col

        p_ks = tf_k.add_paragraph()
        p_ks.text = k_sub
        p_ks.font.size = Pt(9)
        p_ks.font.color.rgb = TEXT_MUTED

    # Bottom Split Cards: Hourly Flow & Automated MIS Reporting
    add_card(s7, Inches(0.8), Inches(3.35), Inches(5.7), Inches(3.6), fill_color=WHITE, border_color=BORDER_COLOR)
    lbox = s7.shapes.add_textbox(Inches(1.0), Inches(3.5), Inches(5.3), Inches(3.3))
    tf_l = lbox.text_frame
    tf_l.word_wrap = True
    p_lt = tf_l.paragraphs[0]
    p_lt.text = "📊 HOURLY PATIENT INFLOW & QUEUE TRIAGE"
    p_lt.font.size = Pt(12)
    p_lt.font.bold = True
    p_lt.font.color.rgb = NAVY

    p_l1 = tf_l.add_paragraph()
    p_l1.text = "• Peak surge detection: Identifies 09:00 - 11:30 AM rush automatically.\n• Triage load balancing: Dynamically alerts staff to open backup dispensing counters.\n• Department breakdown: General Medicine (62%), Maternal Health (18%), Pediatrics (14%), Geriatrics (6%).\n• Zero manual tallies: Eliminates register book bookkeeping errors entirely."
    p_l1.font.size = Pt(10.5)
    p_l1.font.color.rgb = TEXT_DARK

    add_card(s7, Inches(6.8), Inches(3.35), Inches(5.7), Inches(3.6), fill_color=WHITE, border_color=BORDER_COLOR)
    rbox = s7.shapes.add_textbox(Inches(7.0), Inches(3.5), Inches(5.3), Inches(3.3))
    tf_r = rbox.text_frame
    tf_r.word_wrap = True
    p_rt = tf_r.paragraphs[0]
    p_rt.text = "📋 AUTOMATED GOVERNMENT MIS REPORTING"
    p_rt.font.size = Pt(12)
    p_rt.font.bold = True
    p_rt.font.color.rgb = NAVY

    p_r1 = tf_r.add_paragraph()
    p_r1.text = "• 1-Click Daily HMIS Report: Compliant with Ministry of Health reporting schemas.\n• Syndromic Disease Surveillance: Instant alerts on abnormal spikes in antipyretic or antibiotic prescribing for early epidemic warning.\n• Audit-Ready Logs: Every patient encounter timestamped with doctor & pharmacist IDs.\n• District CMO Dashboard: Live aggregated telemetry across all rural sub-centres."
    p_r1.font.size = Pt(10.5)
    p_r1.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 8: Doctor-to-Pharmacist Real-Time Synchronization
    # ==========================================
    s8 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s8, BG_COLOR)
    add_header(s8, "Doctor-to-Pharmacist Prescription Sharing: Real-Time Synchronization", "COMMUNICATION & CONCURRENCY ARCHITECTURE", 8)

    # 3 Architectural Blocks (Doctor Terminal -> WebSocket Message Broker -> Pharmacy Terminal)
    sync_blocks = [
        ("DOCTOR TERMINAL", "1. Consultation Complete\n2. Digital Signature Applied\n3. JSON Payload Generated\n4. Sub-second API POST", LIGHT_BLUE, BLUE_DARK),
        ("REAL-TIME PUB/SUB BROKER", "⚡ WebSocket Engine (<200ms)\n🔄 Distributed Message Queue\n🔒 End-to-End Encryption\n📦 Atomic State Machine", LIGHT_TEAL, TEAL_DARK),
        ("PHARMACY TERMINAL", "1. Live Queue Notification\n2. Patient Name & ID Pops Up\n3. Pre-allocated Stock Reserve\n4. Ready for Barcode Dispense", LIGHT_GREEN, GREEN_DARK)
    ]

    for i, (b_title, b_desc, bg_col, text_col) in enumerate(sync_blocks):
        left = Inches(0.8 + i * 4.0)
        top = Inches(1.65)
        add_card(s8, left, top, Inches(3.75), Inches(3.0), fill_color=WHITE, border_color=BORDER_COLOR)

        bhead = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.15), top + Inches(0.15), Inches(3.45), Inches(0.45))
        bhead.fill.solid()
        bhead.fill.fore_color.rgb = bg_col
        bhead.line.fill.background()
        tf_bh = bhead.text_frame
        tf_bh.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_bh = tf_bh.paragraphs[0]
        p_bh.text = b_title
        p_bh.font.size = Pt(11)
        p_bh.font.bold = True
        p_bh.font.color.rgb = text_col
        p_bh.alignment = PP_ALIGN.CENTER

        bbox = s8.shapes.add_textbox(left + Inches(0.2), top + Inches(0.75), Inches(3.35), Inches(2.1))
        tf_bb = bbox.text_frame
        tf_bb.word_wrap = True
        p_bb = tf_bb.paragraphs[0]
        p_bb.text = b_desc
        p_bb.font.size = Pt(11)
        p_bb.font.color.rgb = TEXT_DARK

    # Bottom Value Summary Card
    add_card(s8, Inches(0.8), Inches(4.85), Inches(11.733), Inches(2.1), fill_color=WHITE, border_color=BORDER_COLOR)
    sbox = s8.shapes.add_textbox(Inches(1.0), Inches(5.0), Inches(11.3), Inches(1.8))
    tf_sb = sbox.text_frame
    tf_sb.word_wrap = True
    p_st = tf_sb.paragraphs[0]
    p_st.text = "KEY ADVANTAGES OVER LEGACY HOSPITAL SYSTEMS"
    p_st.font.size = Pt(12)
    p_st.font.bold = True
    p_st.font.color.rgb = NAVY

    p_s1 = tf_sb.add_paragraph()
    p_s1.text = "• Zero Paper Handoff: Patients do not carry physical slips that get lost, torn, or manipulated.\n• Proactive Pre-Packing: Pharmacists can view incoming prescriptions 5-10 minutes before the patient reaches the dispensing window.\n• High Concurrency Lock: Atomic stock reservations prevent race conditions when multiple doctors prescribe the last remaining units simultaneously."
    p_s1.font.size = Pt(10.5)
    p_s1.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 9: Pharmacy Confirmation and Medicine Dispensing Workflow
    # ==========================================
    s9 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s9, BG_COLOR)
    add_header(s9, "Pharmacy Confirmation & Medicine Dispensing Workflow", "PHARMACY DISPENSING COUNTER", 9)

    disp_steps = [
        ("Step 1: Patient Tap-In", "Patient taps RFID or presents 6-digit ID at counter. Active digital prescription pops up automatically on screen.", LIGHT_BLUE, BLUE_DARK),
        ("Step 2: Prescription Review", "Pharmacist reviews doctor's prescribed generic drugs, dosage, and duration. System displays shelf/bin location.", LIGHT_TEAL, TEAL_DARK),
        ("Step 3: Barcode Verification", "Pharmacist scans medicine package barcode. System validates drug match, batch number, and verifies expiry date >60 days.", LIGHT_AMBER, AMBER_DARK),
        ("Step 4: Confirm & Deduct", "Pharmacist clicks 'Confirm Dispensed'. Inventory stock is deducted in real-time with FEFO (First-Expiry-First-Out) priority.", LIGHT_GREEN, GREEN_DARK),
        ("Step 5: Patient Label & SMS", "System generates bilingual dosage slip and triggers instant SMS/WhatsApp dosage instructions to the patient's phone.", LIGHT_BLUE, BLUE_DARK)
    ]

    for i, (d_title, d_desc, bg_col, text_col) in enumerate(disp_steps):
        left = Inches(0.8 + i * 2.4)
        top = Inches(1.65)
        add_card(s9, left, top, Inches(2.25), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)

        dh = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.12), top + Inches(0.15), Inches(2.01), Inches(0.65))
        dh.fill.solid()
        dh.fill.fore_color.rgb = bg_col
        dh.line.fill.background()
        tf_dh = dh.text_frame
        tf_dh.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_dh = tf_dh.paragraphs[0]
        p_dh.text = d_title
        p_dh.font.size = Pt(10)
        p_dh.font.bold = True
        p_dh.font.color.rgb = text_col
        p_dh.alignment = PP_ALIGN.CENTER

        dbox = s9.shapes.add_textbox(left + Inches(0.15), top + Inches(0.9), Inches(1.95), Inches(4.2))
        tf_d = dbox.text_frame
        tf_d.word_wrap = True
        p_d = tf_d.paragraphs[0]
        p_d.text = d_desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 10: Real-Time Medicine Stock & Dispensing Count
    # ==========================================
    s10 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s10, BG_COLOR)
    add_header(s10, "Real-Time Medicine Stock & Dispensing Count Tracking", "INVENTORY INTELLIGENCE & FEFO MANAGEMENT", 10)

    # Table of Live Stock Items
    table_shape = s10.shapes.add_table(6, 6, Inches(0.8), Inches(1.65), Inches(11.733), Inches(3.2))
    table = table_shape.table

    # Column Widths
    table.columns[0].width = Inches(2.8) # Medicine Name
    table.columns[1].width = Inches(1.8) # Category
    table.columns[2].width = Inches(1.6) # Batch No
    table.columns[3].width = Inches(1.8) # Expiry (FEFO)
    table.columns[4].width = Inches(1.8) # Current Stock
    table.columns[5].width = Inches(1.933) # Status Chip

    headers = ["Medicine Name & Strength", "Category", "Batch ID", "Expiry Date", "Current Stock", "Status"]
    for j, h in enumerate(headers):
        cell = table.cell(0, j)
        cell.fill.solid()
        cell.fill.fore_color.rgb = NAVY
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = WHITE
        p.alignment = PP_ALIGN.CENTER

    stock_rows = [
        ("Paracetamol 500mg Tab", "Analgesic / Antipyretic", "BTH-2026-08A", "12/2027", "4,250 Units", "● Healthy Stock"),
        ("Amoxicillin 500mg Cap", "Antibiotic", "BTH-2025-11F", "06/2026", "180 Units", "▲ Low Stock (Reorder)"),
        ("Metformin 500mg Tab", "Antidiabetic", "BTH-2026-03C", "09/2027", "2,100 Units", "● Healthy Stock"),
        ("ORS Sachet 21.8g", "Oral Rehydration", "BTH-2026-01D", "04/2028", "850 Units", "● Healthy Stock"),
        ("Cetirizine 10mg Tab", "Antihistamine", "BTH-2025-09B", "03/2026", "45 Units", "✖ Critical Alert")
    ]

    for i, row_data in enumerate(stock_rows):
        for j, val in enumerate(row_data):
            cell = table.cell(i+1, j)
            cell.fill.solid()
            if i % 2 == 0:
                cell.fill.fore_color.rgb = WHITE
            else:
                cell.fill.fore_color.rgb = RGBColor(241, 245, 249)
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.size = Pt(10)
            p.font.color.rgb = TEXT_DARK
            if j == 5:
                p.font.bold = True
                if "Critical" in val:
                    p.font.color.rgb = RGBColor(220, 38, 38)
                elif "Low" in val:
                    p.font.color.rgb = AMBER_DARK
                else:
                    p.font.color.rgb = GREEN_DARK

    # Bottom Card: Inventory Pillars
    add_card(s10, Inches(0.8), Inches(5.05), Inches(11.733), Inches(1.9), fill_color=WHITE, border_color=BORDER_COLOR)
    ibox = s10.shapes.add_textbox(Inches(1.0), Inches(5.15), Inches(11.3), Inches(1.6))
    tf_i = ibox.text_frame
    tf_i.word_wrap = True
    p_it = tf_i.paragraphs[0]
    p_it.text = "CORE INVENTORY PILLARS"
    p_it.font.size = Pt(11)
    p_it.font.bold = True
    p_it.font.color.rgb = TEAL_DARK

    p_i1 = tf_i.add_paragraph()
    p_i1.text = "• FEFO (First-Expiry-First-Out) Dispensing: Ensures nearest-expiry batches are dispensed first, preventing medicine wastage.\n• Atomic Transaction Locking: Guarantees zero stock discrepancy even with 20+ concurrent doctors prescribing.\n• Automated Warehouse Replenishment: Generates indent requests directly to District Drug Warehouses (DHS)."
    p_i1.font.size = Pt(10)
    p_i1.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 11: AI OCR for Government Stock Papers and Invoices
    # ==========================================
    s11 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s11, BG_COLOR)
    add_header(s11, "AI OCR for Government Stock Papers, Challans & Vendor Invoices", "AUTOMATED INVENTORY INGESTION", 11)

    ocr_left = add_card(s11, Inches(0.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    ol_box = s11.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(5.3), Inches(5.0))
    tf_ol = ol_box.text_frame
    tf_ol.word_wrap = True
    p_olt = tf_ol.paragraphs[0]
    p_olt.text = "📑 CHALLAN PARSING ENGINE PIPELINE"
    p_olt.font.size = Pt(12)
    p_olt.font.bold = True
    p_olt.font.color.rgb = NAVY

    ocr_points = [
        ("1. Image Preprocessing & De-skewing", "Corrects rotated photos, low-contrast carbon copies, and wrinkled government challan sheets."),
        ("2. Table Layout & Column Segmentation", "Detects tabular structures (Drug Name, Batch No, Exp Date, Quantity, Mfr) even with broken borders."),
        ("3. Multi-Lingual & Numeric OCR", "High-accuracy extraction of alphanumeric batch codes, unit prices, and manufacturing dates."),
        ("4. Human-in-the-Loop Validation UI", "Side-by-side verification: Pharmacist sees original challan image highlighted alongside extracted table before confirming entry.")
    ]
    for opt, opd in ocr_points:
        p = tf_ol.add_paragraph()
        p.text = f"\n{opt}"
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = BLUE_DARK
        p2 = tf_ol.add_paragraph()
        p2.text = opd
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = TEXT_DARK

    ocr_right = add_card(s11, Inches(6.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    or_box = s11.shapes.add_textbox(Inches(7.0), Inches(1.8), Inches(5.3), Inches(5.0))
    tf_or = or_box.text_frame
    tf_or.word_wrap = True
    p_ort = tf_or.paragraphs[0]
    p_ort.text = "⚡ QUANTIFIABLE VALUE & GOVERNANCE"
    p_ort.font.size = Pt(12)
    p_ort.font.bold = True
    p_ort.font.color.rgb = NAVY

    val_points = [
        ("92% Time Savings on Stock Ingestion", "Reduces batch entry time from 45 minutes of manual typing to under 40 seconds of automated scan & verify."),
        ("Zero Typographical Batch Errors", "Prevents erroneous batch IDs or inverted expiry months (e.g. 03/26 vs 06/23) that risk patient safety."),
        ("Tamper-Evident Digital Audit Trail", "Original challan scan is encrypted and linked to the batch inventory record for government quality auditors."),
        ("Works on Low-Cost Mobile Cameras", "No specialized flatbed scanners required; staff can capture challans using smartphone or webcams.")
    ]
    for vpt, vpd in val_points:
        p = tf_or.add_paragraph()
        p.text = f"\n{vpt}"
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = TEAL_DARK
        p2 = tf_or.add_paragraph()
        p2.text = vpd
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 12: AI Model 1 (Structuring) & AI Model 2 (Matching)
    # ==========================================
    s12 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s12, BG_COLOR)
    add_header(s12, "AI Intelligence Suite: Prescription Structuring & Medicine Name Matching", "AI ARCHITECTURE: MODELS 1 & 2", 12)

    # Left: AI Model 1
    add_card(s12, Inches(0.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    m1_box = s12.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.9))
    tf_m1 = m1_box.text_frame
    tf_m1.word_wrap = True
    p_m1t = tf_m1.paragraphs[0]
    p_m1t.text = "🧠 AI MODEL 1: PRESCRIPTION STRUCTURING"
    p_m1t.font.size = Pt(12)
    p_m1t.font.bold = True
    p_m1t.font.color.rgb = BLUE_DARK

    p_m1_desc = tf_m1.add_paragraph()
    p_m1_desc.text = "\n• Architecture: Clinical Named Entity Recognition (NER) & Bio-Transformer NLP.\n• Input: Free-text doctor notes or speech dictation (e.g., 'PCM 500 tid 3d after food with cetrizine 10 od hs').\n• Extracted Entities:\n  - Drug Entity: Paracetamol (500mg)\n  - Frequency: 3 times daily (TDS)\n  - Duration: 3 days (Total: 9 tabs)\n  - Instructions: Post-meal\n• Output: FHIR-compliant structured JSON for pharmacy dispensing engine.\n• Safety: Highlighted confidence scores; pharmacist confirms before dispensing."
    p_m1_desc.font.size = Pt(10.5)
    p_m1_desc.font.color.rgb = TEXT_DARK

    # Right: AI Model 2
    add_card(s12, Inches(6.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    m2_box = s12.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.9))
    tf_m2 = m2_box.text_frame
    tf_m2.word_wrap = True
    p_m2t = tf_m2.paragraphs[0]
    p_m2t.text = "🧬 AI MODEL 2: MEDICINE NAME MATCHING"
    p_m2t.font.size = Pt(12)
    p_m2t.font.bold = True
    p_m2t.font.color.rgb = TEAL_DARK

    p_m2_desc = tf_m2.add_paragraph()
    p_m2_desc.text = "\n• Architecture: Hybrid Fuzzy-Phonetic & Semantic Embedding Matcher (Levenshtein + Soundex + BioBERT).\n• Problem: Doctors write diverse brand names (e.g. 'Calpol', 'Dolo', 'Crocin', 'Pacimol') while government pharmacies stock standard generic 'Paracetamol'.\n• Capabilities:\n  - 99.4% Top-1 Generic Mapping accuracy.\n  - LASA (Look-Alike Sound-Alike) Error Prevention: Distinguishes 'Prednisone' vs 'Prednisolone'.\n  - Dosage Form & Strength Verification (Syrup vs Tablet vs Injection)."
    p_m2_desc.font.size = Pt(10.5)
    p_m2_desc.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 13: AI Model 3 (OCR) & AI Model 4 (Shortage Prediction)
    # ==========================================
    s13 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s13, BG_COLOR)
    add_header(s13, "AI Intelligence Suite: Invoice OCR & Predictive Shortage Analytics", "AI ARCHITECTURE: MODELS 3 & 4", 13)

    # Left: AI Model 3
    add_card(s13, Inches(0.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    m3_box = s13.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.9))
    tf_m3 = m3_box.text_frame
    tf_m3.word_wrap = True
    p_m3t = tf_m3.paragraphs[0]
    p_m3t.text = "👁️ AI MODEL 3: GOVT CHALLAN & INVOICE OCR"
    p_m3t.font.size = Pt(12)
    p_m3t.font.bold = True
    p_m3t.font.color.rgb = BLUE_DARK

    p_m3_desc = tf_m3.add_paragraph()
    p_m3_desc.text = "\n• Architecture: LayoutLMv3 + CRNN Optical Character Recognition with bounding-box regression.\n• Key Capabilities:\n  - Detects complex tables, stamps, handwritten batch marks, and thermal paper printouts.\n  - Validates checksums: Unit Price × Quantity = Total Amount.\n  - Normalizes date formats (DD/MM/YY, MM-YYYY, Exp Date) to ISO-8601 standard.\n• Integration: Direct auto-population into SQLite/Postgres inventory tables with 1-click pharmacist verification."
    p_m3_desc.font.size = Pt(10.5)
    p_m3_desc.font.color.rgb = TEXT_DARK

    # Right: AI Model 4
    add_card(s13, Inches(6.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    m4_box = s13.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.9))
    tf_m4 = m4_box.text_frame
    tf_m4.word_wrap = True
    p_m4t = tf_m4.paragraphs[0]
    p_m4t.text = "📈 AI MODEL 4: PREDICTIVE SHORTAGE FORECASTER"
    p_m4t.font.size = Pt(12)
    p_m4t.font.bold = True
    p_m4t.font.color.rgb = TEAL_DARK

    p_m4_desc = tf_m4.add_paragraph()
    p_m4_desc.text = "\n• Architecture: Temporal Fusion Transformer & XGBoost Time-Series Regressor.\n• Multi-Variable Feature Engineering:\n  - Historical daily dispensing run-rate & seasonality (e.g. Monsoon spikes in ORS & Antibiotics).\n  - Supplier lead time from District Drug Warehouse (avg 7-14 days).\n  - Disease outbreak telemetry across neighboring sub-centres.\n• Proactive Output:\n  - Alerts staff 14 days in advance of critical stockout.\n  - Automatically generates suggested Indent Order Requisition."
    p_m4_desc.font.size = Pt(10.5)
    p_m4_desc.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 14: Automated SMS and WhatsApp Notifications
    # ==========================================
    s14 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s14, BG_COLOR)
    add_header(s14, "Automated SMS & WhatsApp Patient Notifications", "PATIENT ENGAGEMENT & ADHERENCE LAYER", 14)

    notif_types = [
        ("📱 1. Registration Confirmation", "Instant SMS/WhatsApp message with Patient 6-Digit ID (`MED-849201`), Digital Health Card link, and OPD queue token number.", LIGHT_BLUE, BLUE_DARK),
        ("🔔 2. Pharmacy Pickup Alert", "'Your medicines are ready at Dispensing Counter 2. Please tap your card to collect.' Reduces crowded waiting room bottlenecks.", LIGHT_TEAL, TEAL_DARK),
        ("💊 3. Bilingual Dosage Schedule", "Clear morning/afternoon/night medicine breakdown in regional language (Hindi, Tamil, Bengali, Telugu, Marathi, etc.) with icons.", LIGHT_GREEN, GREEN_DARK),
        ("⏰ 4. Chronic Refill & Follow-Up", "Automated SMS alert 3 days before hypertension/diabetes pills finish: 'Time for your monthly checkup and medicine refill at PHC.'", LIGHT_AMBER, AMBER_DARK)
    ]

    for i, (n_title, n_desc, bg_col, text_col) in enumerate(notif_types):
        left = Inches(0.8 + (i % 2) * 6.0)
        top = Inches(1.65 + (i // 2) * 2.65)
        add_card(s14, left, top, Inches(5.7), Inches(2.45), fill_color=WHITE, border_color=BORDER_COLOR)

        nh = s14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.15), top + Inches(0.15), Inches(5.4), Inches(0.42))
        nh.fill.solid()
        nh.fill.fore_color.rgb = bg_col
        nh.line.fill.background()
        tf_nh = nh.text_frame
        tf_nh.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_nh = tf_nh.paragraphs[0]
        p_nh.text = n_title
        p_nh.font.size = Pt(11)
        p_nh.font.bold = True
        p_nh.font.color.rgb = text_col

        nbox = s14.shapes.add_textbox(left + Inches(0.2), top + Inches(0.65), Inches(5.3), Inches(1.65))
        tf_n = nbox.text_frame
        tf_n.word_wrap = True
        p_n = tf_n.paragraphs[0]
        p_n.text = n_desc
        p_n.font.size = Pt(11)
        p_n.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 15: Complete System Architecture
    # ==========================================
    s15 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s15, BG_COLOR)
    add_header(s15, "Complete End-to-End System Architecture", "TECHNICAL ARCHITECTURE & INTEGRATION SPECIFICATION", 15)

    arch_layers = [
        ("1. CLIENT LAYER", "Doctor Web Terminal (React / Tailwind)  |  Pharmacist Station UI  |  Reception NFC Tap Terminal  |  Patient WhatsApp", LIGHT_BLUE, BLUE_DARK),
        ("2. GATEWAY & REALTIME", "FastAPI Async Gateway  |  WebSocket Event Broker (<200ms latency)  |  JWT Role Auth  |  ABHA NDHM Connector", LIGHT_TEAL, TEAL_DARK),
        ("3. CORE MICROSERVICES", "Patient Identity Service  |  Prescription Engine  |  Dispensing Service  |  FEFO Inventory Manager  |  Alert Dispatcher", LIGHT_GREEN, GREEN_DARK),
        ("4. AI & INTELLIGENCE SUITE", "LayoutLMv3 Invoice OCR  |  Clinical NER Structurer  |  Fuzzy Generic Matcher  |  XGBoost Shortage Forecaster", LIGHT_AMBER, AMBER_DARK),
        ("5. DATA & STORAGE LAYER", "PostgreSQL / SQLite Database  |  Redis State Cache  |  Encrypted Document Store  |  Government HMIS Sync Sink", LIGHT_BLUE, BLUE_DARK)
    ]

    for i, (l_title, l_desc, bg_col, text_col) in enumerate(arch_layers):
        top = Inches(1.65 + i * 1.05)
        add_card(s15, Inches(0.8), top, Inches(11.733), Inches(0.95), fill_color=WHITE, border_color=BORDER_COLOR)

        badge = s15.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.95), top + Inches(0.12), Inches(2.6), Inches(0.7))
        badge.fill.solid()
        badge.fill.fore_color.rgb = bg_col
        badge.line.fill.background()
        tf_bg = badge.text_frame
        tf_bg.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_bg = tf_bg.paragraphs[0]
        p_bg.text = l_title
        p_bg.font.size = Pt(10.5)
        p_bg.font.bold = True
        p_bg.font.color.rgb = text_col
        p_bg.alignment = PP_ALIGN.CENTER

        lbox = s15.shapes.add_textbox(Inches(3.7), top + Inches(0.12), Inches(8.6), Inches(0.7))
        tf_l = lbox.text_frame
        tf_l.word_wrap = True
        tf_l.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_ld = tf_l.paragraphs[0]
        p_ld.text = l_desc
        p_ld.font.size = Pt(10.5)
        p_ld.font.color.rgb = TEXT_DARK

    # ==========================================
    # SLIDE 16: Technology Stack & Project Value Summary
    # ==========================================
    s16 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s16, BG_COLOR)
    add_header(s16, "Technology Stack & Project Value Summary", "IMPACT METRICS & DEPLOYMENT ROADMAP", 16)

    # Left: Tech Stack Box
    add_card(s16, Inches(0.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    ts_box = s16.shapes.add_textbox(Inches(1.0), Inches(1.85), Inches(5.3), Inches(4.9))
    tf_ts = ts_box.text_frame
    tf_ts.word_wrap = True
    p_tst = tf_ts.paragraphs[0]
    p_tst.text = "🛠️ TECHNOLOGY STACK"
    p_tst.font.size = Pt(12)
    p_tst.font.bold = True
    p_tst.font.color.rgb = NAVY

    stack_items = [
        ("Frontend Application", "Modern SPA, HTML5/CSS3, Tailwind CSS, Lucide Icons, Chart.js"),
        ("Backend & APIs", "Python 3.14, FastAPI Async Framework, Uvicorn ASGI Server"),
        ("Real-Time Synchronization", "Full-Duplex WebSockets, Event-Driven Pub/Sub Dispatch"),
        ("AI & Machine Learning", "PyTorch, LayoutLMv3 OCR, Clinical NER, BioBERT Embeddings, XGBoost"),
        ("Hardware / IoT", "13.56 MHz RFID/NFC Readers, 2D QR Scanners, Thermal Receipt Printers"),
        ("Database & Security", "PostgreSQL / SQLite, SHA-256 Prescription Audit Ledger, JWT RBAC")
    ]
    for st_title, st_desc in stack_items:
        p = tf_ts.add_paragraph()
        p.text = f"• {st_title}: {st_desc}"
        p.font.size = Pt(10)
        p.font.color.rgb = TEXT_DARK

    # Right: Measurable Impact & Value Summary
    add_card(s16, Inches(6.8), Inches(1.65), Inches(5.7), Inches(5.3), fill_color=WHITE, border_color=BORDER_COLOR)
    im_box = s16.shapes.add_textbox(Inches(7.0), Inches(1.85), Inches(5.3), Inches(4.9))
    tf_im = im_box.text_frame
    tf_im.word_wrap = True
    p_imt = tf_im.paragraphs[0]
    p_imt.text = "🎯 MEASURABLE HEALTHCARE IMPACT"
    p_imt.font.size = Pt(12)
    p_imt.font.bold = True
    p_imt.font.color.rgb = TEAL_DARK

    impacts = [
        ("⏱️ 75% Reduction in Wait Times", "OPD registration and pharmacy dispensing drop from 60+ mins to under 5 mins per patient."),
        ("🛡️ 100% Elimination of Illegibility Errors", "Zero handwritten prescriptions; validated generic selection and barcode verification."),
        ("📉 40% Reduction in Drug Expiry Waste", "FEFO priority dispensing and proactive 14-day AI shortage forecasts save public funds."),
        ("🌐 Scalable Public Health Rollout", "Lightweight, low-cost hardware requirements designed specifically for 25,000+ rural PHCs.")
    ]
    for itit, idesc in impacts:
        p = tf_im.add_paragraph()
        p.text = f"\n{itit}"
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = BLUE_DARK
        p2 = tf_im.add_paragraph()
        p2.text = idesc
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = TEXT_DARK

    # Save presentation
    output_filename = "AI_Healthcare_Management_Pharmacy_Inventory_System.pptx"
    prs.save(output_filename)
    print(f"Presentation successfully created: {os.path.abspath(output_filename)}")

if __name__ == "__main__":
    create_presentation()
