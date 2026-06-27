
// Basic Knowledge Base Interface
interface MedicalQA {
  keywords: string[];
  response: string;
}

// Local Knowledge Base
const KNOWLEDGE_BASE: MedicalQA[] = [
  // 1. Fever
  {
    keywords: ['fever', 'temperature', 'high fever', 'hot', '102', 'fever ka tablet'],
    response: "For fever:<br>• <b>Paracetamol</b> (Dolo 650) or <b>Ibuprofen</b>.<br>• Drink plenty of water and rest.<br>• If fever lasts > 48 hours or is very high (>102°F), visit a doctor."
  },
  // 2. Cold / Runny Nose
  {
    keywords: ['cold', 'runny nose', 'sneezing', 'sneeze', 'bhai cold'],
    response: "For cold and runny nose:<br>• <b>Cetirizine</b> or <b>Levocetirizine</b> to control sneezing.<br>• Steam inhalation for relief.<br>• Stay warm and hydrated."
  },
  // 3. Cough
  {
    keywords: ['cough', 'dry cough', 'wet cough', 'cough thik'],
    response: "For cough:<br>• <b>Cough Syrup</b> and warm water gargles.<br>• For dry cough, use specific dry-cough syrups.<br>• If it persists > 4-5 days, consult a doctor."
  },
  // 4. Headache
  {
    keywords: ['headache', 'head pain', 'sir dard', 'migraine'],
    response: "For headache:<br>• <b>Paracetamol</b> or <b>Ibuprofen</b>.<br>• Rest in a dark room and avoid screens.<br>• Drink water to avoid dehydration."
  },
  // 5. Body Pain
  {
    keywords: ['body pain', 'muscle pain', 'ache', 'joint pain'],
    response: "For body/muscle pain:<br>• <b>Paracetamol</b> or <b>Ibuprofen</b>.<br>• Apply a warm compress or pain relief spray."
  },
  // 6. Sore Throat
  {
    keywords: ['sore throat', 'throat pain', 'throat irritation', 'throat kharab'],
    response: "For sore throat:<br>• Warm salt-water gargle.<br>• <b>Cough Syrup</b> or throat lozenges.<br>• Paracetamol if accompanied by fever."
  },
  // 7. Stomach Pain
  {
    keywords: ['stomach pain', 'stomach ache', 'abdominal', 'belly pain'],
    response: "For stomach pain:<br>• <b>Antacid tablets</b> or <b>Digestive Syrup</b> (if acidity related).<br>• If pain is sharp/severe, consult a doctor immediately."
  },
  // 8. Acidity
  {
    keywords: ['acidity', 'heartburn', 'gas', 'gerd', 'burning'],
    response: "For acidity:<br>• <b>Pantoprazole</b> or <b>Omeprazole</b> (empty stomach).<br>• <b>Digene Syrup</b> for instant relief.<br>• Avoid spicy/oily foods."
  },
  // 9. Diarrhea
  {
    keywords: ['diarrhea', 'loose motion', 'loose motions'],
    response: "For loose motions:<br>• <b>ORS</b> is crucial to prevent dehydration.<br>• <b>Anti-diarrheal tablets</b> may help.<br>• Eat light food (curd rice, banana)."
  },
  // 10. Constipation
  {
    keywords: ['constipation', 'hard stool'],
    response: "For constipation:<br>• Increase water and fiber intake.<br>• Mild laxatives or digestive syrups may help."
  },
  // 11. Vomiting
  {
    keywords: ['vomit', 'nausea', 'vomiting', 'puke'],
    response: "For vomiting:<br>• Anti-vomiting tablets.<br>• Sip <b>ORS</b> slowly to stay hydrated.<br>• Avoid solid food for a few hours."
  },
  // 12. Allergies
  {
    keywords: ['allergy', 'itching', 'allergies', 'skin itch'],
    response: "For allergies:<br>• <b>Cetirizine</b> or <b>Levocetirizine</b>.<br>• Avoid the allergen trigger."
  },
  // 13. Skin Rash
  {
    keywords: ['rash', 'skin rash', 'redness', 'hives'],
    response: "For skin rash:<br>• Apply <b>Antibiotic Ointment</b> or Calamine lotion.<br>• Clean with antiseptic wipes/Savlon."
  },
  // 14. Minor Cuts
  {
    keywords: ['cut', 'wound', 'bleeding', 'finger cut'],
    response: "For minor cuts:<br>1. Clean with Dettol/Savlon.<br>2. Apply <b>Antibiotic Ointment</b>.<br>3. Cover with <b>Gauze/Band-Aid</b>."
  },
  // 15. Burns
  {
    keywords: ['burn', 'burnt', 'scald'],
    response: "For burns:<br>• Run cool water over the area (10 mins).<br>• Apply <b>Burn Cream</b>.<br>• Do NOT apply ice, toothpaste, or butter."
  },
  // 16. Dehydration
  {
    keywords: ['dehydration', 'thirsty', 'dry mouth'],
    response: "For dehydration:<br>• Drink <b>ORS solution</b> or coconut water.<br>• Sip plain water frequently."
  },
  // 17. Period Pain
  {
    keywords: ['period', 'cramps', 'menstrual', 'period pain'],
    response: "For period cramps:<br>• Use a <b>Hot Water Bag</b>.<br>• <b>Paracetamol</b> or Meftal (consult doc) may help."
  },
  // 18. Pregnancy
  {
    keywords: ['pregnant', 'pregnancy', 'test kit'],
    response: "Pregnancy doubt:<br>• Use a <b>Pregnancy Test Kit</b> for confirmation (first morning urine)."
  },
  // 19. Baby Care
  {
    keywords: ['baby', 'diaper rash', 'baby cold', 'infant'],
    response: "Baby Care:<br>• <b>Rash:</b> Use Baby Rash Cream.<br>• <b>Cold:</b> Baby nasal drops & mild steam (indirect).<br>• Consult pediatrician for fever."
  },
  // 20. Diabetes
  {
    keywords: ['diabetes', 'sugar level', 'insulin', 'glucometer'],
    response: "Diabetes:<br>• Check sugar with <b>Glucometer & Strips</b>.<br>• Follow doctor's diet & insulin advice strictly."
  },
  // 21. Blood Pressure
  {
    keywords: ['bp', 'blood pressure', 'hypertension'],
    response: "For BP:<br>• Monitor at home using a <b>BP Monitor</b>.<br>• Reduce salt intake and excessive stress."
  },
  // 22. Breathing / Asthma
  {
    keywords: ['asthma', 'breathing', 'breathlessness', 'inhaler', 'wheezing'],
    response: "For breathing issues:<br>• Use prescribed <b>Inhaler</b>.<br>• <b>Nebulizer</b> can help open airways.<br>• Seek EMERGENCY help if severe."
  },
  // 23. Sleep
  {
    keywords: ['sleep', 'insomnia', 'can\'t sleep'],
    response: "Sleep tips:<br>• Avoid caffeine & screens before bed.<br>• Try deep breathing.<br>• If chronic, consult a doctor."
  },
  // 24. Anxiety
  {
    keywords: ['anxiety', 'anxious', 'stress', 'panic'],
    response: "For anxiety:<br>• No OTC meds recommended.<br>• Try deep breathing (4-7-8 technique).<br>• Speak to a professional counselor."
  },
  // 25. Eye Problems
  {
    keywords: ['eye', 'burning eyes', 'dry eyes'],
    response: "For eye irritation:<br>• Use lubricating <b>Eye Drops</b>.<br>• Wash with cold water.<br>• Avoid rubbing eyes."
  },
  // 26. Ear Pain
  {
    keywords: ['ear pain', 'ear ache'],
    response: "For ear pain:<br>• Warm compress outside ear.<br>• OTC Ear drops for wax/mild pain.<br>• Don't insert objects inside."
  },
  // 27. Nose Blocked
  {
    keywords: ['blocked nose', 'congestion', 'stuffy nose', 'nasal block'],
    response: "For blocked nose:<br>• <b>Steam inhalation</b>.<br>• <b>Nasal Spray/Drops</b> (Otrivin etc) for temporary relief."
  },
  // 28. First Aid Kit
  {
    keywords: ['first aid', 'kit', 'emergency kit'],
    response: "Basic Kit Essentials:<br>• Bandages, Gauze, Tape<br>• Antiseptic (Dettol), Ointment<br>• Thermometer, Scissors, ORS."
  },
  // 29. Mask / Hygiene
  {
    keywords: ['mask', 'n95', 'surgical mask', 'hygiene'],
    response: "Masks:<br>• <b>N95</b>: Best filtration.<br>• <b>Surgical</b>: Good for daily use.<br>• Sanitise hands frequently."
  },
  // 30. Gym / Fitness
  {
    keywords: ['gym', 'workout', 'protein', 'fitness', 'muscle'],
    response: "Gym/Recovery:<br>• <b>Whey Protein</b> for muscle repair.<br>• <b>Electrolytes</b> for hydration.<br>• Multivitamins for general health."
  },
  // 31. Weight Loss
  {
    keywords: ['weight loss', 'fat loss', 'slim'],
    response: "Weight Loss:<br>• No magic pill exists.<br>• Focus on Calorie Deficit + Exercise.<br>• Avoid sugar and processed food."
  },
  // 32. Hair Fall
  {
    keywords: ['hair fall', 'hair loss', 'balding'],
    response: "Hair Fall:<br>• Use mild shampoo & eat protein/iron rich diet.<br>• Multivitamins (Biotin) may help.<br>• Consult dermatologist for severe loss."
  },
  // 33. Skin Dryness
  {
    keywords: ['dry skin', 'dryness', 'moisturizer'],
    response: "Dry Skin:<br>• Apply <b>Moisturizer</b> or Petroleum Jelly.<br>• Drink more water.<br>• Avoid very hot showers."
  },
  // 34. Hand Injury
  {
    keywords: ['hand injury', 'hurt finger', 'swelling'],
    response: "Injury:<br>• Apply <b>Ice Pack</b> to reduce swelling.<br>• Rest the area.<br>• If pain is severe, get an X-ray."
  },
  // Greetings & Safety
  {
    keywords: ['hi', 'hello', 'hey', 'greetings', 'namaste'],
    response: "Hello! I am Dr. AI. I can help with general health, first aid, and medicine suggestions. How can I assist you?"
  },
  {
    keywords: ['hiv', 'cancer', 'heart attack', 'stroke', 'tumor', 'chest pain'],
    response: "⚠️ <b>Critical Warning</b>: For serious conditions like Heart Attack, Stroke, Cancer, or HIV, please <b>visit a hospital immediately</b>. Dr. AI is only for minor/general assistance."
  }
];

export async function generateDoctorResponse(prompt: string): Promise<string> {
  const lowerPrompt = prompt.toLowerCase();

  // 1. Search Local Knowledge Base
  const match = KNOWLEDGE_BASE.find(qa => qa.keywords.some(k => lowerPrompt.includes(k)));

  if (match) {
    // Simulate network delay for realism
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(match.response);
      }, 800);
    });
  }

  // 2. Default Fallback
  return new Promise(resolve => {
    setTimeout(() => {
      resolve("I apologize, but I am not equipped to diagnose that specific query yet.<br><br>I can allow you to buy medicines or help with:<br>• <b>General Illnesses</b> (Cold, Fever, Cough)<br>• <b>First Aid</b> (Cuts, Burns)<br>• <b>Stomach Issues</b> (Acidity, Gas)<br>• <b>Chronic Care</b> (Diabetes Tips)<br><br>Please ask about one of these topics!");
    }, 1000);
  });
}