export interface CarData {
  brand?: string;
  model?: string;
  year_of_manufacture?: string;
  body_type?: string;
  estimated_price?: string;
  fuel_consumption?: string;
  
  identity_brand?: string;
  identity_model?: string;
  identity_year?: string | number;
  identity_content?: string;
  identity_price?: string;
  identity_status?: string;
  /** Optional: production run size or free text when the model is limited (AI / API). */
  identity_limited_production?: string | number;
  identity_carrosserie?: string;
  powertrain_moteur?: string;
  powertrain_puissance?: string;
  powertrain_couple?: string;
  powertrain_transmission?: string;
  powertrain_motricite?: string;
  powertrain_content_1?: string;
  powertrain_content_2?: string;
  performance_0_100?: string;
  performance_vitesse_max?: string;
  performance_chassis?: string;
  performance_direction?: string;
  performance_content_1?: string;
  performance_content_2?: string;
  efficiency_conso?: string;
  efficiency_poids?: string;
  efficiency_c02?: string;
  efficiency_critair?: string;
  efficiency_content_1?: string;
  efficiency_content_2?: string;
  tech_interior_infotainment?: string;
  tech_interior_eclairage?: string;
  tech_interior_securite?: string;
  tech_interior_aides?: string;
  tech_interior_content_1?: string;
  tech_interior_content_2?: string;
  buying_guide_cible?: string;
  buying_guide_atout?: string;
  buying_guide_alternat?: string;
  buying_guide_content_1?: string;
  buying_guide_content_2?: string;
}