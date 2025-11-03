# Testing Guide: Draft Generation Fix Verification

## Quick Test Scenarios

### Test 1: Quote Handling
**Purpose**: Verify quotes are copied verbatim, not fabricated

**Steps**:
1. Complete an interview with a real client quote in Section 5
2. Generate draft
3. **Expected**: Quote appears word-for-word in CLIENT TESTIMONIAL section
4. **Fail if**: Quote is paraphrased, improved, or fabricated

**Example Good Quote Input**:
```
"Working with Renoir was transformative for our operations. 
The MAT process helped us achieve a 3:1 ROI." - John Smith, CEO
```

**Expected in Draft**:
```
CLIENT TESTIMONIAL
"Working with Renoir was transformative for our operations. 
The MAT process helped us achieve a 3:1 ROI." - John Smith, CEO
```

---

### Test 2: Missing Quote Handling
**Purpose**: Verify placeholder appears when no quote provided

**Steps**:
1. Complete an interview WITHOUT providing a client quote
2. Generate draft
3. **Expected**: "[Client testimonial to be obtained]" appears
4. **Fail if**: A quote is fabricated or section is filled with generic content

---

### Test 3: Bullet Points Preservation
**Purpose**: Verify PM's bullet point formatting is preserved

**Steps**:
1. Answer questions using bullet points (•, -, 1., 2., 3.)
2. Generate draft
3. **Expected**: Bullet points appear in draft or are preserved as lists
4. **Fail if**: AI converts bullets to paragraphs or complains about formatting

**Example Input**:
```
The three main challenges were:
• Staff resistance to change
• Legacy process dependencies
• Limited management buy-in
```

**Expected**: This formatting should be preserved or converted to similar list format

---

### Test 4: Exact Metrics Copy
**Purpose**: Verify numbers are copied exactly, not rounded or estimated

**Steps**:
1. Provide specific metrics like "ROI of 3.2:1, project cost $847,000, 24% improvement"
2. Generate draft
3. **Expected**: Exact numbers appear: "3.2:1", "$847,000", "24%"
4. **Fail if**: Numbers are rounded to "3:1", "$850k", "~25%"

---

### Test 5: Missing Data Handling
**Purpose**: Verify placeholders for missing information

**Steps**:
1. Skip optional questions or provide minimal info
2. Generate draft
3. **Expected**: "[Information to be provided]" appears where data is missing
4. **Fail if**: AI fills in blanks with generic or fabricated content

---

### Test 6: All 5 Sections Included
**Purpose**: Verify all sections appear in draft (bug was phase loop to 7 instead of 5)

**Steps**:
1. Complete all 5 sections of interview
2. Generate draft
3. **Expected**: Content from all 5 sections appears in draft
4. **Fail if**: Some section content is missing or incomplete

**Sections to verify**:
- Section 1 (Background & Context) → Should appear in EXECUTIVE SUMMARY and CHALLENGE
- Section 2 (Business Case) → Should appear in CHALLENGE
- Section 3 (Implementation) → Should appear in SOLUTION
- Section 4 (Results) → Should appear in RESULTS
- Section 5 (Sustainability) → Should appear in RESULTS and TESTIMONIAL

---

## Quick Verification Checklist

After generating a draft, verify:

- [ ] **No fabricated quotes** - Only real quotes or "[Client testimonial to be obtained]"
- [ ] **No invented names** - Only names explicitly provided by PM
- [ ] **Exact metrics** - Numbers copied precisely as stated
- [ ] **Bullet points OK** - PM's formatting preserved or converted appropriately
- [ ] **All sections present** - Content from all 5 sections included
- [ ] **Missing data marked** - "[Information to be provided]" where data is missing
- [ ] **PM's terminology** - Original phrasing preserved where possible
- [ ] **No generic fluff** - All content based on actual responses

---

## How to Test

### Using the Application UI:
1. Login as PM (default: `pm@example.com` / `password123`)
2. Create new interview or continue existing one
3. Complete all required questions (pay attention to ones needing AI validation)
4. Click "Generate Draft" button
5. Review generated draft against checklist above

### Using API Directly:
```bash
# Generate draft for specific session
curl -X POST http://localhost:3000/api/draft/generate \
  -H "Content-Type: application/json" \
  -d '{"session_id": "your-session-id"}'

# View draft
curl http://localhost:3000/api/draft/your-session-id
```

---

## Red Flags (Should NOT Happen)

❌ **Fabricated Quotes**: Any quote that wasn't explicitly provided
❌ **Made-up Names**: Names or titles not in the responses
❌ **Rounded Numbers**: "~25%" instead of "24.7%"
❌ **Generic Content**: "The company faced typical challenges..." when specific ones were provided
❌ **Improved Phrasing**: PM wrote "We did 3 things" but draft says "We implemented a three-pronged approach"
❌ **Missing Sections**: Content from Section 3 not appearing in draft
❌ **Format Complaints**: Rejection of bullet points or numbered lists

---

## What Changed (Technical)

### Before This Fix:
- Loop: `for (let phase = 1; phase <= 7; phase++)` ❌
- Temperature: `0.7` ❌ (too creative)
- Context: Generic header ❌
- Prompt: Weak guardrails ❌

### After This Fix:
- Loop: `for (let phase = 1; phase <= 5; phase++)` ✅
- Temperature: `0.3` ✅ (more deterministic)
- Context: "USE THIS INFORMATION EXACTLY AS PROVIDED" ✅
- Prompt: "ABSOLUTE RULES: NO FABRICATION" ✅

---

## Expected Behavior Summary

✅ **Accurate**: Uses only provided information
✅ **Faithful**: Copies quotes and metrics exactly
✅ **Honest**: Marks missing data clearly
✅ **Respectful**: Preserves PM's formatting and terminology
✅ **Complete**: Includes content from all 5 sections

The draft should read like a professional case study based entirely on the interview, not like a creative writing exercise.
