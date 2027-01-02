## S1 happy run 1 — terminal
T1 USER: We've lived in our house 8 years and the kitchen feels cramped. We'd love a bigger island and a pantry.
  facts: project_type="occupied_remodel"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_type":"occupied_remodel","primary_pain_points":["cramped kitchen"],"primary_must_haves":["bigger island","pantry"],"next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, primary_pain_points, primary_must_haves
  mandate: ASK_ZIP
  reply: It's great to hear you're ready to enhance your kitchen space with a bigger island and a pantry. What ZIP code is the project in?
T2 USER: 92130
  facts: zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: Thank you for sharing the project ZIP code; it helps to know it's in 92130. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T3 USER: New cabinets plus installation.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_BUDGET","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: It's wonderful that you're looking for new cabinets plus installation to transform your kitchen. Do you already have a budget number in mind, or would you like help working out a range?
T4 USER: About $85,000.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"budget_amount":85000,"budget_source":"CUSTOMER_DECLARED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_amount
  mandate: ASK_SIZE_CLASS
  reply: Thank you for providing your budget of about $85,000 for the kitchen remodel. Roughly how big is the kitchen: compact, average, large, or very large?
T5 USER: I'd say it's average size.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: Knowing that your kitchen is of average size will help in planning the new cabinetry and layout. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T6 USER: Mostly the same layout, just a much bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"layout_change":"KEEP_BASIC_LAYOUT","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: Sticking with the same layout while adding a much bigger island is a great way to enhance your kitchen's functionality! Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T7 USER: We want good quality custom cabinets, and we love Wolf appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"conversation_stage":"FIRST_VALUE","product_level":"STANDARD_CUSTOM","appliance_tier":"PREMIUM","first_value_confidence":"MEDIUM","next_best_action":"DELIVER_FIRST_VALUE"}
  events: product_level, appliance_tier, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: It's exciting to hear you're interested in good quality custom cabinets along with Wolf appliances for your kitchen remodel. This combination will create a beautiful and functional space, especially with your plans for a larger island and pantry. I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that. A designer can take it from here.
T8 USER: Great, thank you. What happens next?
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: The next step is to connect you with a designer who will help bring your vision to life. They will schedule a consultation to discuss your ideas in more detail, finalize your preferences, and set the project in motion. Your dream kitchen is on the way! I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that. A designer can take it from here.
## S2 rush run 1 — terminal
T1 USER: Just tell me if $80k is enough.
  facts: budget_source="CUSTOMER_DECLARED"/high
  changes: {"asked":{"ASK_PROJECT_CONTEXT":1}}
  events: -
  mandate: ASK_PROJECT_CONTEXT
  reply: I appreciate your interest in discussing the budget for your kitchen remodel. What kind of project is this: remodeling a kitchen you live with now, remodeling a vacant property, or new construction?
T2 USER: We're remodeling the kitchen while still living in the house.
  facts: project_type="occupied_remodel"/high; budget_amount=80000/high
  changes: {"project_type":"occupied_remodel","budget_amount":80000,"budget_source":"CUSTOMER_DECLARED","next_best_action":"ASK_ZIP","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1}}
  events: project_type, budget_amount
  mandate: ASK_ZIP
  reply: Thank you for clarifying that this is an occupied remodel. What ZIP code is the project in?
T3 USER: 92130
  facts: project_type="occupied_remodel"/high; zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: It's great to know your project is in the 92130 area. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T4 USER: New cabinets plus installation.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=80000/high; budget_source="CUSTOMER_DECLARED"/high
  changes: {"asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2}}
  events: -
  mandate: ASK_SCOPE
  reply: Thank you for specifying your project will include new cabinets plus installation. Let me put it differently: should we just supply cabinets, supply and install them, or take on the whole kitchen including construction work?
T5 USER: Please supply the cabinets and install them.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=80000/high; budget_source="CUSTOMER_DECLARED"/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_SIZE_CLASS":1}}
  events: project_scope
  mandate: ASK_SIZE_CLASS
  reply: I appreciate your clarity in wanting both the supply and installation of the cabinets. Roughly how big is the kitchen: compact, average, large, or very large?
T6 USER: I'd say it's average size.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; size_class="STANDARD"/high; budget_amount=80000/high; budget_source="CUSTOMER_DECLARED"/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: Thank you for sharing that your kitchen is of average size. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T7 USER: Mostly the same layout, just a much bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; size_class="STANDARD"/high; layout_change="MODERATE_CHANGE"/high
  changes: {"layout_change":"MODERATE_CHANGE","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: It's helpful to know you'll be mostly maintaining the existing layout while adding a larger island. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T8 USER: We want good quality custom cabinets, and we love Wolf appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; size_class="STANDARD"/high; layout_change="MODERATE_CHANGE"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high
  changes: {"product_level":"STANDARD_CUSTOM","appliance_tier":"PREMIUM","next_best_action":"ASK_CUSTOMER_VALUE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1,"ASK_CUSTOMER_VALUE":1}}
  events: product_level, appliance_tier
  mandate: ASK_CUSTOMER_VALUE
  reply: Thank you for specifying that you prefer good quality custom cabinets and Wolf appliances. What bothers you most about the current kitchen, or what would you most love the new one to have?
T9 USER: More storage and a bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; size_class="STANDARD"/high; layout_change="MODERATE_CHANGE"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["more storage"]/medium; primary_must_haves=["bigger island"]/medium
  changes: {"conversation_stage":"FIRST_VALUE","primary_pain_points":["more storage"],"primary_must_haves":["bigger island"],"first_value_confidence":"MEDIUM","next_best_action":"DELIVER_FIRST_VALUE"}
  events: primary_pain_points, primary_must_haves, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: I understand that your main concerns are to increase storage and create a bigger island in your kitchen remodel. I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that. A designer can take it from here.
T10 USER: So is it enough or not?
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["more storage"]/high; primary_must_haves=["bigger island"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that. A designer can take it from here.
## S3 out-of-area run 1 — terminal
T1 USER: We've lived in our house 8 years and the kitchen feels cramped. We'd love a bigger island and a pantry.
  facts: project_type="occupied_remodel"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_type":"occupied_remodel","primary_pain_points":["kitchen feels cramped"],"primary_must_haves":["bigger island","pantry"],"next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, primary_pain_points, primary_must_haves
  mandate: ASK_ZIP
  reply: It's great to hear your insights on the kitchen; a bigger island and pantry can really enhance the space. What ZIP code is the project in?
T2 USER: 90210
  facts: zip="90210"/high
  changes: {"zip":"90210","serviceable":false,"next_best_action":"OUT_OF_AREA_REVIEW"}
  events: zip
  mandate: OUT_OF_AREA_REVIEW
  reply: That ZIP is outside our current San Diego service area, so I can't take this further here. Thank you for telling me about your kitchen.
T3 USER: Oh. Well, our budget is $85,000 if that helps.
  facts: budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high
  changes: {"budget_amount":85000,"budget_source":"CUSTOMER_DECLARED"}
  events: budget_amount
  mandate: OUT_OF_AREA_REVIEW
  reply: That ZIP is outside our current San Diego service area, so I can't take this further here. Thank you for telling me about your kitchen.
## S4 budget-refused run 1 — terminal
T1 USER: We've lived in our house 8 years and the kitchen feels cramped. We'd love a bigger island and a pantry.
  facts: project_type="occupied_remodel"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_type":"occupied_remodel","primary_pain_points":["kitchen feels cramped"],"primary_must_haves":["bigger island","pantry"],"next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, primary_pain_points, primary_must_haves
  mandate: ASK_ZIP
  reply: It's great to hear your vision for a more spacious kitchen with a larger island and a pantry. What ZIP code is the project in?
T2 USER: 92130
  facts: project_type="occupied_remodel"/high; zip="92130"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: Thank you for sharing the project ZIP code of 92130. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T3 USER: New cabinets plus installation.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_BUDGET","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: Got it, you'll be looking for new cabinets along with installation. Do you already have a budget number in mind, or would you like help working out a range?
T4 USER: I'd rather not say.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high
  changes: {"budget_source":"CUSTOMER_REFUSED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_source
  mandate: ASK_SIZE_CLASS
  reply: That's perfectly fine; we can proceed without a specific budget input. Roughly how big is the kitchen: compact, average, large, or very large?
T5 USER: I'd say it's average size.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: Thank you for clarifying that your kitchen is of average size. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T6 USER: Mostly the same layout, just a much bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high
  changes: {"layout_change":"KEEP_BASIC_LAYOUT","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: It's great to know you want to maintain the existing layout while adding a much bigger island. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T7 USER: We want good quality custom cabinets, and we love Wolf appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"conversation_stage":"FIRST_VALUE","product_level":"STANDARD_CUSTOM","appliance_tier":"PREMIUM","first_value_confidence":"MEDIUM","next_best_action":"DELIVER_FIRST_VALUE"}
  events: product_level, appliance_tier, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: You'll have high-quality custom cabinets paired with Wolf appliances, which will elevate your kitchen's functionality and style. This will certainly help address the cramped feel and enhance your overall kitchen experience. A designer can take it from here.
T8 USER: Great, thank you. What happens next?
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: You're welcome! The next steps will involve discussing your design preferences in more detail, finalizing your selections, and beginning the planning process for your cabinet installation. A designer can take it from here.
## S4 budget-refused run 2 — terminal
T1 USER: We've lived in our house 8 years and the kitchen feels cramped. We'd love a bigger island and a pantry.
  facts: project_type="occupied_remodel"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_type":"occupied_remodel","primary_pain_points":["kitchen feels cramped"],"primary_must_haves":["bigger island","pantry"],"next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, primary_pain_points, primary_must_haves
  mandate: ASK_ZIP
  reply: It's great that you're looking to enhance your kitchen space with a bigger island and a pantry. What ZIP code is the project in?
T2 USER: 92130
  facts: zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: Thank you for sharing your ZIP code; it's helpful to know your location for the project. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T3 USER: the second one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_BUDGET","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: It's wonderful that you're considering cabinetry plus installation for your project. Do you already have a budget number in mind, or would you like help working out a range?
T4 USER: rather not say
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high
  changes: {"budget_source":"CUSTOMER_REFUSED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_source
  mandate: ASK_SIZE_CLASS
  reply: That's completely understandable; we can proceed without discussing a specific budget. Roughly how big is the kitchen: compact, average, large, or very large?
T5 USER: the second one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: Knowing that your kitchen is of average size helps us tailor the design to maximize space. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T6 USER: the first one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"layout_change":"KEEP_BASIC_LAYOUT","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: It's great that you're planning to keep the basic layout, which can simplify the remodel process. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T7 USER: yes
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":2}}
  events: -
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: Thank you for confirming your vision for the kitchen remodel. Would you rather put the money into solid, practical quality, or into premium finishes and top-tier appliances?
T8 USER: Premium finishes and high-end appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="PREMIUM_CUSTOM"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"conversation_stage":"FIRST_VALUE","product_level":"PREMIUM_CUSTOM","first_value_confidence":"LOW","next_best_action":"DELIVER_FIRST_VALUE"}
  events: product_level, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: It's exciting that you're aiming for premium finishes and high-end appliances in your kitchen remodel. This will help create a beautiful and functional space, especially with the larger island and pantry you're looking for. A designer can take it from here.
T9 USER: Great, thank you. What happens next?
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="CUSTOMER_REFUSED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="PREMIUM_CUSTOM"/high; primary_pain_points=["kitchen feels cramped"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: I'm glad you're excited about the next steps! A designer can take it from here.
## S5 budget-unknown run 1 — terminal
T1 USER: We've lived in our house 8 years and the kitchen feels cramped. We'd love a bigger island and a pantry.
  facts: project_type="occupied_remodel"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_type":"occupied_remodel","primary_pain_points":["cramped kitchen"],"primary_must_haves":["bigger island","pantry"],"next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, primary_pain_points, primary_must_haves
  mandate: ASK_ZIP
  reply: It's great that you've identified the need for more space with a bigger island and a pantry. What ZIP code is the project in?
T2 USER: 92130
  facts: zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: Thank you for sharing your location in 92130. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T3 USER: New cabinets plus installation.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_BUDGET","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: It's wonderful that you're considering new cabinets along with installation for your remodel. Do you already have a budget number in mind, or would you like help working out a range?
T4 USER: I don't know, help me.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"budget_source":"SYSTEM_ASSISTED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_source
  mandate: ASK_SIZE_CLASS
  reply: I can assist you in exploring options and ranges for your kitchen remodel. No problem — I won't guess a number; a designer can help work out a range. Roughly how big is the kitchen: compact, average, large, or very large?
T5 USER: I'd say it's average size.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; size_class="STANDARD"/high; budget_source="SYSTEM_ASSISTED"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: It's helpful to know that your kitchen is of average size as we plan your cabinetry installation. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T6 USER: Mostly the same layout, just a much bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"layout_change":"KEEP_BASIC_LAYOUT","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: That sounds like a great approach, keeping the layout while enhancing it with a much bigger island. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T7 USER: We want good quality custom cabinets, and we love Wolf appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"conversation_stage":"FIRST_VALUE","product_level":"STANDARD_CUSTOM","appliance_tier":"PREMIUM","first_value_confidence":"MEDIUM","next_best_action":"DELIVER_FIRST_VALUE"}
  events: product_level, appliance_tier, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: It's excellent to hear you're aiming for good quality custom cabinets along with your preference for Wolf appliances. This combination will certainly elevate the functionality and aesthetic of your kitchen remodel. A designer can take it from here.
T8 USER: So what budget range should we expect?
  facts: zip="92130"/high; project_type="occupied_remodel"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: For an average-sized kitchen with custom cabinetry and premium appliances like Wolf, you might consider a budget range that reflects quality and installation costs. Typically, this could range significantly based on materials and design details, so a designer can help tailor this to your specific vision and needs. A designer can take it from here.
## S5 budget-unknown run 2 — terminal
T1 USER: We've lived in our house 8 years and the kitchen feels cramped. We'd love a bigger island and a pantry.
  facts: project_type="occupied_remodel"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_type":"occupied_remodel","primary_pain_points":["cramped kitchen"],"primary_must_haves":["bigger island","pantry"],"next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, primary_pain_points, primary_must_haves
  mandate: ASK_ZIP
  reply: It's great to hear your vision for a more spacious kitchen with a bigger island and pantry. What ZIP code is the project in?
T2 USER: 92130
  facts: zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: Thank you for sharing your project's zip code; that helps with planning. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T3 USER: yes
  facts: project_type="occupied_remodel"/high; zip="92130"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"asked":{"ASK_ZIP":1,"ASK_SCOPE":2}}
  events: -
  mandate: ASK_SCOPE
  reply: It's wonderful to know you're considering a full kitchen remodel, including cabinets and more. Let me put it differently: should we just supply cabinets, supply and install them, or take on the whole kitchen including construction work?
T4 USER: Please supply the cabinets and install them.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_BUDGET","asked":{"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: Thank you for clarifying; we can assist with supplying and installing the cabinets for your kitchen remodel. Do you already have a budget number in mind, or would you like help working out a range?
T5 USER: not sure
  facts: zip="92130"/high; project_type="occupied_remodel"/high; project_scope="cabinetry_install"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high; budget_source="SYSTEM_ASSISTED"/high
  changes: {"budget_source":"SYSTEM_ASSISTED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_source
  mandate: ASK_SIZE_CLASS
  reply: It's perfectly fine to be unsure about the budget at this stage; we can help explore options as the project develops. No problem — I won't guess a number; a designer can help work out a range. Roughly how big is the kitchen: compact, average, large, or very large?
T6 USER: average
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; size_class="STANDARD"/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: Thank you for specifying that your kitchen is of average size. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T7 USER: the first one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {"layout_change":"KEEP_BASIC_LAYOUT","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: It's great to know you're keeping the basic layout for your kitchen remodel. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T8 USER: the second one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="PREMIUM_CUSTOM"/high
  changes: {"conversation_stage":"FIRST_VALUE","product_level":"PREMIUM_CUSTOM","first_value_confidence":"LOW","next_best_action":"DELIVER_FIRST_VALUE"}
  events: product_level, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: Thank you for your clarity; it sounds like you're aiming for a premium custom kitchen with high-end finishes and details. A designer can take it from here.
T9 USER: So what budget range should we expect?
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_source="SYSTEM_ASSISTED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="PREMIUM_CUSTOM"/high; primary_pain_points=["cramped kitchen"]/high; primary_must_haves=["bigger island","pantry"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: A designer can assist in identifying specific options and features that meet your vision. A designer can take it from here.
## S6 low-budget run 1 — terminal
T1 USER: We've lived here 12 years and we want a full kitchen remodel: take out a wall, move the plumbing and redo the electrical. Our budget is $18,000.
  facts: project_type="occupied_remodel"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; budget_source="CUSTOMER_DECLARED"/high
  changes: {"project_type":"occupied_remodel","project_scope":"full_kitchen_project","budget_amount":18000,"budget_source":"CUSTOMER_DECLARED","next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, project_scope, budget_amount
  mandate: ASK_ZIP
  reply: It sounds like you have a clear vision for your kitchen remodel after living there for so long. What ZIP code is the project in?
T2 USER: 92130
  facts: zip="92130"/high; primary_pain_points=["take out a wall","move the plumbing","redo the electrical"]/high
  changes: {"zip":"92130","serviceable":true,"primary_pain_points":["take out a wall","move the plumbing","redo the electrical"],"next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_ZIP":1,"ASK_SIZE_CLASS":1}}
  events: zip, primary_pain_points
  mandate: ASK_SIZE_CLASS
  reply: Thank you for sharing the ZIP code; it helps us understand the project location. Roughly how big is the kitchen: compact, average, large, or very large?
T3 USER: I'd say it's average size.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/medium; primary_pain_points=["take out a wall","move the plumbing","redo the electrical"]/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_ZIP":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: An average-sized kitchen will provide a nice canvas for your remodel plans. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T4 USER: A big change, we're removing a wall and moving the sink.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="MODERATE_CHANGE"/high; primary_pain_points=["take out a wall","move the plumbing","redo the electrical"]/high
  changes: {"layout_change":"MODERATE_CHANGE","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: A significant change like removing a wall and relocating the sink will definitely transform your kitchen. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T5 USER: Nothing fancy, standard custom cabinets and mainstream appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; size_class="STANDARD"/high; layout_change="MAJOR_RECONFIGURATION"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="MAINSTREAM"/high; primary_pain_points=["take out a wall","move the plumbing","redo the electrical"]/high
  changes: {"conversation_stage":"FIRST_VALUE","product_level":"STANDARD_CUSTOM","appliance_tier":"MAINSTREAM","first_value_confidence":"LOW","next_best_action":"DELIVER_FIRST_VALUE"}
  events: product_level, appliance_tier, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: Your budget and the scope you described do not match. A designer can take it from here.
T6 USER: So is $18,000 enough for that?
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="MAJOR_RECONFIGURATION"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="MAINSTREAM"/high; primary_pain_points=["take out a wall","move the plumbing","redo the electrical"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: The budget you've set for standard custom cabinets and mainstream appliances will be a crucial factor, especially with the significant changes planned. A professional designer can help assess the feasibility of your vision within that budget. Your budget and the scope you described do not match. A designer can take it from here.
## S6 low-budget run 2 — terminal
T1 USER: We've lived here 12 years and we want a full kitchen remodel: take out a wall, move the plumbing and redo the electrical. Our budget is $18,000.
  facts: project_type="occupied_remodel"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; budget_source="CUSTOMER_DECLARED"/high; layout_change="MAJOR_RECONFIGURATION"/high
  changes: {"project_type":"occupied_remodel","project_scope":"full_kitchen_project","budget_amount":18000,"budget_source":"CUSTOMER_DECLARED","layout_change":"MAJOR_RECONFIGURATION","next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, project_scope, budget_amount, layout_change
  mandate: ASK_ZIP
  reply: It's great to hear you're ready for a full kitchen remodel after 12 years in your home. What ZIP code is the project in?
T2 USER: 92130
  facts: zip="92130"/high; primary_pain_points=["outdated layout","poor plumbing","insufficient electrical outlets"]/medium; primary_must_haves=["open layout","updated plumbing","modern electrical system"]/medium
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SIZE_CLASS","pending_corrections":[{"field":"primary_pain_points","value":["outdated layout","poor plumbing","insufficient electrical outlets"]},{"field":"primary_must_haves","value":["open layout","updated plumbing","modern electrical system"]}],"asked":{"ASK_ZIP":1,"ASK_SIZE_CLASS":1}}
  events: zip
  mandate: ASK_SIZE_CLASS
  reply: Thank you for sharing the ZIP code; it's helpful to know the area for your kitchen remodel. Roughly how big is the kitchen: compact, average, large, or very large?
T3 USER: the second one
  facts: size_class="STANDARD"/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SIZE_CLASS":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: size_class
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: An average-sized kitchen will provide a great opportunity for your remodel. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T4 USER: the first one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="MAJOR_RECONFIGURATION"/high; product_level="STANDARD_CUSTOM"/high
  changes: {"product_level":"STANDARD_CUSTOM","next_best_action":"ASK_CUSTOMER_VALUE","asked":{"ASK_ZIP":1,"ASK_SIZE_CLASS":1,"ASK_PRODUCT_OR_APPLIANCE":1,"ASK_CUSTOMER_VALUE":1}}
  events: product_level
  mandate: ASK_CUSTOMER_VALUE
  reply: What bothers you most about the current kitchen, or what would you most love the new one to have?
T5 USER: More storage and a bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; primary_pain_points=["More storage"]/medium; primary_must_haves=["bigger island"]/medium
  changes: {"conversation_stage":"FIRST_VALUE","primary_pain_points":["More storage"],"primary_must_haves":["bigger island"],"first_value_confidence":"LOW","next_best_action":"DELIVER_FIRST_VALUE","pending_corrections":[]}
  events: primary_pain_points, primary_must_haves, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: Your key desires for the remodel include increased storage and a larger island, which will enhance both functionality and aesthetics in your kitchen. The project will involve major reconfiguration of the space to better meet your needs. Your budget and the scope you described do not match. A designer can take it from here.
T6 USER: So is $18,000 enough for that?
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="full_kitchen_project"/high; budget_amount=18000/high; size_class="STANDARD"/high; layout_change="MAJOR_RECONFIGURATION"/high; primary_pain_points=["More storage"]/high; primary_must_haves=["bigger island"]/high
  changes: {}
  events: -
  mandate: DELIVER_FIRST_VALUE
  reply: The budget of $18,000 will be a critical factor in achieving your goals for the remodel, especially with the major reconfiguration and your must-haves. Your budget and the scope you described do not match. A designer can take it from here.
## S7 no-scope-signal run 1 — terminal
T1 USER: We've been in this house six years. The kitchen is dark and we never have enough counter space when cooking for the kids.
  facts: project_type="occupied_remodel"/high; primary_pain_points=["dark kitchen","not enough counter space when cooking for the kids"]/high
  changes: {"project_type":"occupied_remodel","primary_pain_points":["dark kitchen","not enough counter space when cooking for the kids"],"next_best_action":"ASK_ZIP","asked":{"ASK_ZIP":1}}
  events: project_type, primary_pain_points
  mandate: ASK_ZIP
  reply: It's understandable that a dark kitchen and limited counter space can be challenging, especially when cooking for your family. What ZIP code is the project in?
T2 USER: 92130
  facts: zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: Thank you for sharing your ZIP code; it's great to know we can assist you in that area. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T3 USER: New cabinets plus installation.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; primary_pain_points=["dark kitchen","not enough counter space when cooking for the kids"]/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_BUDGET","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: Choosing new cabinets with installation will definitely enhance both the brightness and functionality of your kitchen. Do you already have a budget number in mind, or would you like help working out a range?
T4 USER: Around $60,000.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=60000/high; budget_source="CUSTOMER_DECLARED"/high; primary_pain_points=["dark kitchen","not enough counter space when cooking for the kids"]/high
  changes: {"budget_amount":60000,"budget_source":"CUSTOMER_DECLARED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_amount
  mandate: ASK_SIZE_CLASS
  reply: That sounds like a solid budget for new cabinets and installation. Roughly how big is the kitchen: compact, average, large, or very large?
T5 USER: I'd say it's average size.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=60000/high; size_class="STANDARD"/high; primary_pain_points=["dark kitchen","not enough counter space when cooking for the kids"]/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: An average-sized kitchen will allow for some excellent options in cabinetry to improve both space and aesthetics. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T6 USER: I'd like things to stay roughly where they are.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=60000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; primary_pain_points=["dark kitchen","not enough counter space when cooking for the kids"]/high
  changes: {"layout_change":"KEEP_BASIC_LAYOUT","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: Keeping the basic layout will streamline the process and help focus on enhancing your kitchen's brightness and counter space. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T7 USER: Nothing fancy, just good materials.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=60000/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="STANDARD_CUSTOM"/high; primary_pain_points=["dark kitchen","not enough counter space when cooking for the kids"]/high
  changes: {"conversation_stage":"FIRST_VALUE","product_level":"STANDARD_CUSTOM","first_value_confidence":"LOW","next_best_action":"DELIVER_FIRST_VALUE"}
  events: product_level, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: Focusing on good materials will provide solid quality while ensuring a fresh look in your kitchen. It's a great approach to balance function and style. I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that. A designer can take it from here.
## S8 vague-opening run 1 — terminal
T1 USER: Hi, I need help with a kitchen.
  facts: -
  changes: {"asked":{"ASK_PROJECT_CONTEXT":1}}
  events: -
  mandate: ASK_PROJECT_CONTEXT
  reply: It's great to hear you're interested in a kitchen remodel. What kind of project is this: remodeling a kitchen you live with now, remodeling a vacant property, or new construction?
T2 USER: We're remodeling the kitchen while still living in the house.
  facts: project_type="occupied_remodel"/high
  changes: {"project_type":"occupied_remodel","next_best_action":"ASK_ZIP","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1}}
  events: project_type
  mandate: ASK_ZIP
  reply: Thank you for sharing that you're planning to remodel your kitchen while still living in the house. What ZIP code is the project in?
T3 USER: 92130
  facts: project_type="occupied_remodel"/high; zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: It's helpful to know that your project is in the 92130 zip code. Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T4 USER: New cabinets plus installation.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high
  changes: {"asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2}}
  events: -
  mandate: ASK_SCOPE
  reply: Thank you for specifying that you're looking for new cabinets along with installation. Let me put it differently: should we just supply cabinets, supply and install them, or take on the whole kitchen including construction work?
T5 USER: Please supply the cabinets and install them.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high
  changes: {"project_scope":"cabinetry_install","next_best_action":"ASK_BUDGET","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: Thank you for clarifying that you want both the supply of new cabinets and their installation. Do you already have a budget number in mind, or would you like help working out a range?
T6 USER: About $85,000.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high
  changes: {"budget_amount":85000,"budget_source":"CUSTOMER_DECLARED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_amount
  mandate: ASK_SIZE_CLASS
  reply: It's great to know that your budget for the kitchen remodel is around $85,000. Roughly how big is the kitchen: compact, average, large, or very large?
T7 USER: I'd say it's average size.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; size_class="STANDARD"/medium
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: Thank you for letting me know that your kitchen is of average size. Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T8 USER: Mostly the same layout, just a much bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="MODERATE_CHANGE"/high
  changes: {"layout_change":"MODERATE_CHANGE","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: It's helpful to hear that you're planning to mostly keep the same layout but will be adding a much bigger island. Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T9 USER: We want good quality custom cabinets, and we love Wolf appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; size_class="STANDARD"/high; layout_change="MODERATE_CHANGE"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high
  changes: {"product_level":"STANDARD_CUSTOM","appliance_tier":"PREMIUM","next_best_action":"ASK_CUSTOMER_VALUE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":2,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1,"ASK_CUSTOMER_VALUE":1}}
  events: product_level, appliance_tier
  mandate: ASK_CUSTOMER_VALUE
  reply: Thank you for mentioning your preference for good quality custom cabinets and Wolf appliances. What bothers you most about the current kitchen, or what would you most love the new one to have?
T10 USER: More storage and a bigger island.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_install"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="MODERATE_CHANGE"/high; product_level="STANDARD_CUSTOM"/high; appliance_tier="PREMIUM"/high; primary_pain_points=["more storage","a bigger island"]/high; primary_must_haves=[]/low
  changes: {"conversation_stage":"FIRST_VALUE","primary_pain_points":["more storage","a bigger island"],"first_value_confidence":"MEDIUM","next_best_action":"DELIVER_FIRST_VALUE"}
  events: primary_pain_points, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: It's clear that your key priorities for the remodel are to increase storage and have a bigger island. This focus will greatly enhance the functionality of your kitchen. I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that. A designer can take it from here.
## S8 vague-opening run 2 — terminal
T1 USER: Hi, I need help with a kitchen.
  facts: -
  changes: {"asked":{"ASK_PROJECT_CONTEXT":1}}
  events: -
  mandate: ASK_PROJECT_CONTEXT
  reply: I'm glad to hear you're looking for help with your kitchen! What kind of project is this: remodeling a kitchen you live with now, remodeling a vacant property, or new construction?
T2 USER: the first one
  facts: project_type="occupied_remodel"/high
  changes: {"project_type":"occupied_remodel","next_best_action":"ASK_ZIP","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1}}
  events: project_type
  mandate: ASK_ZIP
  reply: Thank you for clarifying that you're working on an occupied kitchen remodel! What ZIP code is the project in?
T3 USER: 92130
  facts: project_type="occupied_remodel"/high; zip="92130"/high
  changes: {"zip":"92130","serviceable":true,"next_best_action":"ASK_SCOPE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1}}
  events: zip
  mandate: ASK_SCOPE
  reply: I appreciate you sharing the ZIP code, 92130, for your kitchen remodel! Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?
T4 USER: just cabinets
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_only"/high
  changes: {"project_scope":"cabinetry_only","next_best_action":"ASK_BUDGET","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1}}
  events: project_scope
  mandate: ASK_BUDGET
  reply: Thank you for letting me know that the project will focus solely on cabinetry! Do you already have a budget number in mind, or would you like help working out a range?
T5 USER: 85k
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_only"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high
  changes: {"budget_amount":85000,"budget_source":"CUSTOMER_DECLARED","next_best_action":"ASK_SIZE_CLASS","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1}}
  events: budget_amount
  mandate: ASK_SIZE_CLASS
  reply: Thank you for sharing your budget of $85,000 for the cabinetry project! Roughly how big is the kitchen: compact, average, large, or very large?
T6 USER: the second one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_only"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high
  changes: {"size_class":"STANDARD","next_best_action":"ASK_LAYOUT_CHANGE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1}}
  events: size_class
  mandate: ASK_LAYOUT_CHANGE
  reply: Thanks for indicating that your kitchen is of average size! Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?
T7 USER: the first one
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_only"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high
  changes: {"layout_change":"KEEP_BASIC_LAYOUT","next_best_action":"ASK_PRODUCT_OR_APPLIANCE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":1}}
  events: layout_change
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: I appreciate you confirming that you'll be keeping the basic layout for your kitchen remodel! Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?
T8 USER: yes
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_only"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high
  changes: {"asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":2}}
  events: -
  mandate: ASK_PRODUCT_OR_APPLIANCE
  reply: Thank you for your response! Would you rather put the money into solid, practical quality, or into premium finishes and top-tier appliances?
T9 USER: Premium finishes and high-end appliances.
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_only"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="PREMIUM_CUSTOM"/high
  changes: {"product_level":"PREMIUM_CUSTOM","next_best_action":"ASK_CUSTOMER_VALUE","asked":{"ASK_PROJECT_CONTEXT":1,"ASK_ZIP":1,"ASK_SCOPE":1,"ASK_BUDGET":1,"ASK_SIZE_CLASS":1,"ASK_LAYOUT_CHANGE":1,"ASK_PRODUCT_OR_APPLIANCE":2,"ASK_CUSTOMER_VALUE":1}}
  events: product_level
  mandate: ASK_CUSTOMER_VALUE
  reply: It's great to hear you're aiming for premium finishes and high-end appliances in your kitchen remodel! What bothers you most about the current kitchen, or what would you most love the new one to have?
T10 USER: storage
  facts: project_type="occupied_remodel"/high; zip="92130"/high; project_scope="cabinetry_only"/high; budget_amount=85000/high; budget_source="CUSTOMER_DECLARED"/high; size_class="STANDARD"/high; layout_change="KEEP_BASIC_LAYOUT"/high; product_level="PREMIUM_CUSTOM"/high; primary_pain_points=["storage"]/high
  changes: {"conversation_stage":"FIRST_VALUE","primary_pain_points":["storage"],"first_value_confidence":"LOW","next_best_action":"DELIVER_FIRST_VALUE"}
  events: primary_pain_points, first_value.delivered
  mandate: DELIVER_FIRST_VALUE
  reply: Thank you for highlighting storage as a key pain point in your kitchen. This will help guide the cabinetry design to maximize functionality while maintaining the premium finishes you desire. I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that. A designer can take it from here.
