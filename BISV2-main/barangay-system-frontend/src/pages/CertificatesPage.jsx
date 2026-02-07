// src/pages/CertificatesPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  TextField,
  MenuItem,
  Button,
  Divider,
  Autocomplete,
} from '@mui/material';
import api from '../api';
import jsPDF from 'jspdf';

const CERTIFICATE_TYPES = [
  { value: 'barangay_clearance', label: 'Barangay Clearance', category: 'REGULAR' },
  // REGULAR
  { value: 'calamity_loan', label: 'Certificate of Calamity Loan', category: 'REGULAR' },
  { value: 'loan', label: 'Certificate of Loan', category: 'REGULAR' },
  { value: 'employment_work', label: 'Certificate of Employment', category: 'REGULAR' },
  { value: 'meralco', label: 'Certificate of Meralco Connection', category: 'REGULAR' },
  { value: 'school', label: 'Certificate of School Enrollment', category: 'REGULAR' },
  { value: 'bank', label: 'Certificate of Bank Account', category: 'REGULAR' },
  { value: 'medical', label: 'Certificate of Medical', category: 'REGULAR' },
  { value: 'lending', label: 'Certificate of Lending', category: 'REGULAR' },
  { value: 'police_clearance', label: 'Police Clearance Certificate', category: 'REGULAR' },
  { value: 'co_maker', label: 'Certificate as Co-Maker', category: 'REGULAR' },
  { value: 'death_assessment', label: 'Certificate of Death Assessment', category: 'REGULAR' },
  { value: 'dswd', label: 'DSWD Certificate', category: 'REGULAR' },
  { value: 'legal', label: 'Legal Certificate', category: 'REGULAR' },
  { value: 'passport', label: 'Passport Certificate', category: 'REGULAR' },
  { value: 'philhealth', label: 'PhilHealth Certificate', category: 'REGULAR' },
  { value: 'cable_installation', label: 'Certificate of Cable Installation', category: 'REGULAR' },
  { value: 'baptismal', label: 'Baptismal Certificate', category: 'REGULAR' },
  { value: 'suki_card', label: 'Certificate for Suki Card', category: 'REGULAR' },
  { value: 'motorcycle_application', label: 'Certificate of Motorcycle Application', category: 'REGULAR' },
  { value: 'motorcycle_loan', label: 'Certificate of Motorcycle Loan', category: 'REGULAR' },
  { value: 'itr', label: 'ITR Certificate', category: 'REGULAR' },
  { value: 'enrollment', label: 'Certificate of Enrollment', category: 'REGULAR' },
  { value: 'postal', label: 'Postal Certificate', category: 'REGULAR' },
  { value: 'medical_assistance', label: 'Certificate of Medical Assistance', category: 'REGULAR' },
  { value: 'registration', label: 'Certificate of Registration', category: 'REGULAR' },
  { value: 'license', label: 'License Certificate', category: 'REGULAR' },
  { value: 'sss', label: 'SSS Certificate', category: 'REGULAR' },
  { value: 'nbi', label: 'NBI Certificate', category: 'REGULAR' },
  { value: 'bir', label: 'BIR Certificate', category: 'REGULAR' },
  { value: 'pvao_veterans', label: 'PVAO Veterans Certificate', category: 'REGULAR' },
  { value: 'hospitalization', label: 'Certificate of Hospitalization', category: 'REGULAR' },
  { value: 'lost_passport', label: 'Certificate for Lost Passport', category: 'REGULAR' },
  { value: 'board_walk', label: 'Board Walk Certificate', category: 'REGULAR' },
  { value: 'city_hall', label: 'City Hall Certificate', category: 'REGULAR' },
  { value: 'maynilad', label: 'Maynilad Certificate', category: 'REGULAR' },
  { value: 'business', label: 'Business Certificate', category: 'REGULAR' },
  { value: 'mayors_permit', label: "Mayor's Permit Certificate", category: 'REGULAR' },
  { value: 'burial', label: 'Certificate of Burial', category: 'REGULAR' },
  { value: 'health', label: 'Health Certificate', category: 'REGULAR' },
  { value: 'birth_certificate', label: 'Birth Certificate', category: 'REGULAR' },
  { value: 'bank_account', label: 'Certificate of Bank Account', category: 'REGULAR' },
  { value: 'lending_abroad', label: 'Certificate of Lending/Abroad', category: 'REGULAR' },
  { value: 'co_maker_lending', label: 'Certificate as Co-Maker for Lending', category: 'REGULAR' },
  { value: 'pagibig_loan', label: 'Certificate of PAG-IBIG Loan', category: 'REGULAR' },
  { value: 'ojt', label: 'Certificate of OJT', category: 'REGULAR' },
  { value: 'scholarship', label: 'Certificate of Scholarship', category: 'REGULAR' },
  { value: 'abroad', label: 'Certificate for Abroad Travel', category: 'REGULAR' },
  { value: 'interview', label: 'Certificate of Interview', category: 'REGULAR' },
  { value: 'registration_employment', label: 'Certificate of Registration/Employment', category: 'REGULAR' },
  { value: 'bond', label: 'Bond Certificate', category: 'REGULAR' },
  { value: 'comelec', label: 'COMELEC Certificate', category: 'REGULAR' },
  { value: 'guardianship', label: 'Certificate of Guardianship', category: 'REGULAR' },
  { value: 'tricycle_permit', label: 'Tricycle Permit Certificate', category: 'REGULAR' },
  { value: 'pldt', label: 'PLDT Certificate', category: 'REGULAR' },
  { value: 'burial_assistance', label: 'Certificate of Burial Assistance', category: 'REGULAR' },
  { value: 'library', label: 'Library Certificate', category: 'REGULAR' },
  { value: 'postal_id', label: 'Postal ID Certificate', category: 'REGULAR' },
  { value: 'pedicab_loan', label: 'Certificate of Pedicab Loan', category: 'REGULAR' },
  { value: 'sss_pension', label: 'Certificate of SSS Pension', category: 'REGULAR' },
  { value: 'travel_abroad', label: 'Certificate for Travel Abroad', category: 'REGULAR' },
  { value: 'office', label: 'Office Certificate', category: 'REGULAR' },
  { value: 'baptismal_confirmation', label: 'Baptismal & Confirmation Certificate', category: 'REGULAR' },
  { value: 'prc', label: 'PRC Certificate', category: 'REGULAR' },
  { value: 'co_maker_motorcycle_loan', label: 'Certificate as Co-Maker for Motorcycle Loan', category: 'REGULAR' },
  { value: 'co_maker_motor_loan', label: 'Certificate as Co-Maker for Motor Loan', category: 'REGULAR' },
  { value: 'building_permit', label: 'Building Permit Certificate', category: 'REGULAR' },
  { value: 'tin', label: 'TIN Certificate', category: 'REGULAR' },
  { value: 'meralco_additional_meter', label: 'Certificate for Meralco Additional Meter', category: 'REGULAR' },
  { value: 'loan_lending', label: 'Certificate of Loan/Lending', category: 'REGULAR' },
  { value: 'pre_natal_check_up', label: 'Certificate of Pre-Natal Check-Up', category: 'REGULAR' },
  { value: 'sports', label: 'Sports Certificate', category: 'REGULAR' },
  { value: 'philippine_heart_center', label: 'Philippine Heart Center Certificate', category: 'REGULAR' },
  { value: 'bdo', label: 'BDO Certificate', category: 'REGULAR' },
  { value: 'vendor', label: 'Vendor Certificate', category: 'REGULAR' },
  { value: 'remittance', label: 'Certificate of Remittance', category: 'REGULAR' },
  { value: 'board_exam', label: 'Certificate of Board Exam', category: 'REGULAR' },
  { value: 'housing_assistance', label: 'Certificate of Housing Assistance', category: 'REGULAR' },
  { value: 'employee_assistance_claim', label: 'Certificate of Employee Assistance Claim', category: 'REGULAR' },
  { value: 'personal_collection', label: 'Certificate of Personal Collection', category: 'REGULAR' },
  { value: 'credit_card', label: 'Certificate of Credit Card', category: 'REGULAR' },
  { value: 'sewer_line_pipe_laying', label: 'Certificate of Sewer Line Pipe Laying', category: 'REGULAR' },
  { value: 'baptismal_permit', label: 'Baptismal Permit Certificate', category: 'REGULAR' },
  { value: 'zoning', label: 'Zoning Certificate', category: 'REGULAR' },
  { value: 'lotto', label: 'Lotto Certificate', category: 'REGULAR' },
  { value: 'medical_financial_assistance', label: 'Certificate of Medical/Financial Assistance', category: 'REGULAR' },
  { value: 'medical_financial', label: 'Certificate of Medical/Financial', category: 'REGULAR' },
  { value: 'id_renewal', label: 'Certificate of ID Renewal', category: 'REGULAR' },
  { value: 'residential', label: 'Certificate of Residency', category: 'REGULAR' },
  { value: 'transfer_address_moving_out', label: 'Certificate of Address Transfer', category: 'REGULAR' },
  { value: 'sky_cable', label: 'Sky Cable Certificate', category: 'REGULAR' },
  { value: 'plm_entrance', label: 'Certificate of PLM Entrance', category: 'REGULAR' },
  { value: 'affidavit_of_lost', label: 'Affidavit of Lost', category: 'REGULAR' },
  { value: 'nha', label: 'NHA Certificate', category: 'REGULAR' },
  { value: 'court_clearance', label: 'Court Clearance Certificate', category: 'REGULAR' },
  { value: 'gsis', label: 'GSIS Certificate', category: 'REGULAR' },
  { value: 'motorcycle_driver', label: 'Certificate of Motorcycle Driver', category: 'REGULAR' },
  { value: 'pnp', label: 'PNP Certificate', category: 'REGULAR' },
  { value: 'pagibig', label: 'PAG-IBIG Certificate', category: 'REGULAR' },
  { value: 'since_birth', label: 'Certificate Since Birth', category: 'REGULAR' },
  { value: 'guarantor', label: 'Guarantor Certificate', category: 'REGULAR' },
  { value: 'sidecar_cover', label: 'Certificate of Sidecar Cover', category: 'REGULAR' },
  { value: 'voters_registration', label: 'Certificate of Voters Registration', category: 'REGULAR' },
  { value: 'internet_connection', label: 'Certificate of Internet Connection', category: 'REGULAR' },
  { value: 'atm', label: 'ATM Certificate', category: 'REGULAR' },
  { value: 'bail', label: 'Bail Certificate', category: 'REGULAR' },
  { value: 'death_certificate', label: 'Death Certificate', category: 'REGULAR' },
  { value: 'pedicab_sidecar_loan', label: 'Certificate of Pedicab/Sidecar Loan', category: 'REGULAR' },
  { value: 'business_online_shoes', label: 'Business Certificate (Online Shoes)', category: 'REGULAR' },
  { value: 'prc_updating', label: 'PRC Update Certificate', category: 'REGULAR' },
  { value: 'person_with_disability', label: 'Certificate of Person with Disability', category: 'REGULAR' },
  { value: 'nbi_clearance', label: 'NBI Clearance Certificate', category: 'REGULAR' },
  { value: 'mayors_permit_health_card', label: "Mayor's Permit & Health Card Certificate", category: 'REGULAR' },
  { value: 'phil_health_number', label: 'Certificate of PhilHealth Number', category: 'REGULAR' },
  { value: 'philhealth_number', label: 'PhilHealth Number Certificate', category: 'REGULAR' },
  { value: 'ptcfor', label: 'PTCFOR Certificate', category: 'REGULAR' },
  { value: 'dpwd', label: 'DPWD Certificate', category: 'REGULAR' },
  { value: 'pwd', label: 'PWD Certificate', category: 'REGULAR' },
  { value: 'c4w', label: 'C4W Certificate', category: 'REGULAR' },
  { value: 'tesda', label: 'TESDA Certificate', category: 'REGULAR' },
  { value: 'pawnshop', label: 'Pawnshop Certificate', category: 'REGULAR' },
  { value: 'funeral', label: 'Funeral Certificate', category: 'REGULAR' },
  { value: 'renewal_ptcfor', label: 'Certificate of PTCFOR Renewal', category: 'REGULAR' },
  { value: 'housing_loan', label: 'Certificate of Housing Loan', category: 'REGULAR' },
  { value: 'pension', label: 'Pension Certificate', category: 'REGULAR' },
  { value: 'sss_id', label: 'SSS ID Certificate', category: 'REGULAR' },
  { value: 'tin_id_number', label: 'Certificate of TIN ID Number', category: 'REGULAR' },
  { value: 'expiry_police_clearance', label: 'Certificate of Police Clearance Expiry', category: 'REGULAR' },
  { value: 'als', label: 'ALS Certificate', category: 'REGULAR' },
  { value: 'kabaka', label: 'Kabaka Certificate', category: 'REGULAR' },
  { value: 'dole', label: 'DOLE Certificate', category: 'REGULAR' },
  { value: 'red_cross', label: 'Red Cross Certificate', category: 'REGULAR' },
  { value: 'expiry_passport', label: 'Certificate of Passport Expiry', category: 'REGULAR' },
  { value: 'expiry_nbi', label: 'Certificate of NBI Expiry', category: 'REGULAR' },
  { value: 'side_car', label: 'Certificate of Sidecar', category: 'REGULAR' },
  { value: 'assessment_building', label: 'Certificate of Building Assessment', category: 'REGULAR' },
  { value: 'motorcade', label: 'Motorcade Certificate', category: 'REGULAR' },
  { value: 'mapma', label: 'MAPMA Certificate', category: 'REGULAR' },
  { value: 'renewal_drivers_license', label: 'Certificate of Driver License Renewal', category: 'REGULAR' },
  { value: 'dti', label: 'DTI Certificate', category: 'REGULAR' },
  { value: 'lto', label: 'LTO Certificate', category: 'REGULAR' },
  { value: 'civil_service', label: 'Certificate of Civil Service', category: 'REGULAR' },
  { value: 'pjmp', label: 'PJMP Certificate', category: 'REGULAR' },
  { value: 'pagibig_fund', label: 'PAG-IBIG Fund Certificate', category: 'REGULAR' },
  { value: 'eastwast_ageas_life_co', label: 'Eastwest Ageas Life Co. Certificate', category: 'REGULAR' },
  { value: 'sss_co_maker', label: 'Certificate as SSS Co-Maker', category: 'REGULAR' },
  { value: 'mse', label: 'MSE Certificate', category: 'REGULAR' },
  { value: 'books', label: 'Books Certificate', category: 'REGULAR' },
  { value: 'trapal', label: 'Trapal Certificate', category: 'REGULAR' },
  { value: 'nso', label: 'NSO Certificate', category: 'REGULAR' },
  { value: 'boys_town', label: 'Boys Town Certificate', category: 'REGULAR' },
  { value: 'fundline', label: 'Fundline Certificate', category: 'REGULAR' },
  { value: 'converge_internet', label: 'Certificate of Converge Internet Connection', category: 'REGULAR' },
  { value: 'excavation_permit', label: 'Excavation Permit Certificate', category: 'REGULAR' },
  { value: 'educational_purpose', label: 'Certificate for Educational Purpose', category: 'REGULAR' },
  { value: 'parking_collector', label: 'Parking Collector Certificate', category: 'REGULAR' },
  { value: 'renting_apartment', label: 'Certificate of Apartment Rental', category: 'REGULAR' },
  { value: 'housing_rehabilitation', label: 'Certificate of Housing Rehabilitation', category: 'REGULAR' },
  { value: 'solo_parent', label: 'Solo Parent Certificate', category: 'REGULAR' },
  { value: 'mtro', label: 'MTRO Certificate', category: 'REGULAR' },
  { value: 'mtro_permit', label: 'MTRO Permit Certificate', category: 'REGULAR' },
  { value: 'lbc', label: 'LBC Certificate', category: 'REGULAR' },
  { value: 'day_care', label: 'Day Care Certificate', category: 'REGULAR' },
  { value: 'mortgage_loan', label: 'Certificate of Mortgage Loan', category: 'REGULAR' },
  { value: 'afp', label: 'AFP Certificate', category: 'REGULAR' },
  { value: 'document', label: 'Document Certificate', category: 'REGULAR' },
  { value: 'poea', label: 'POEA Certificate', category: 'REGULAR' },
  { value: 'immigration', label: 'Immigration Certificate', category: 'REGULAR' },
  { value: 'embassy', label: 'Embassy Certificate', category: 'REGULAR' },
  { value: 'lost_license', label: 'Certificate for Lost License', category: 'REGULAR' },
  { value: 'voters_certificate', label: 'Voters Certificate', category: 'REGULAR' },
  { value: 'correction_document', label: 'Certificate of Document Correction', category: 'REGULAR' },
  { value: 'senior_citizen', label: 'Senior Citizen Certificate', category: 'REGULAR' },
  { value: 'caritas_salve_cooperative', label: 'Caritas Salve Cooperative Certificate', category: 'REGULAR' },
  { value: 'ucpb', label: 'UCPB Certificate', category: 'REGULAR' },
  { value: 'solo_parent_id', label: 'Solo Parent ID Certificate', category: 'REGULAR' },
  { value: 'no_center', label: 'No Center Certificate', category: 'REGULAR' },
  { value: 'solicitation', label: 'Solicitation Certificate', category: 'REGULAR' },
  { value: 'flexible_benefits_program', label: 'Certificate of Flexible Benefits Program', category: 'REGULAR' },
  { value: 'ebike_loan', label: 'Certificate of E-Bike Loan', category: 'REGULAR' },
  { value: 'house_transfer', label: 'Certificate of House Transfer', category: 'REGULAR' },
  { value: 'hospital_death', label: 'Certificate for Hospital Death', category: 'REGULAR' },
  { value: 'taxi_franchise', label: 'Taxi Franchise Certificate', category: 'REGULAR' },
  { value: 'gadtech_phonestars', label: 'Gadtech Phonestars Certificate', category: 'REGULAR' },
  { value: 'mtpb', label: 'MTPB Certificate', category: 'REGULAR' },
  { value: 'pagibig_housing_loan', label: 'Certificate of PAG-IBIG Housing Loan', category: 'REGULAR' },
  { value: 'four_ps', label: '4Ps Certificate', category: 'REGULAR' },
  { value: 'summer_job', label: 'Certificate of Summer Job', category: 'REGULAR' },
  { value: 'promissory', label: 'Promissory Certificate', category: 'REGULAR' },
  { value: 'loan_abenson', label: 'Certificate of Loan/Abenson', category: 'REGULAR' },
  { value: 'renewal_permit', label: 'Certificate of Permit Renewal', category: 'REGULAR' },
  { value: 'access_pass', label: 'Access Pass Certificate', category: 'REGULAR' },
  { value: 'contract_renewal', label: 'Certificate of Contract Renewal', category: 'REGULAR' },
  { value: 'cooperative', label: 'Cooperative Certificate', category: 'REGULAR' },
  { value: 'house_renovation', label: 'Certificate of House Renovation', category: 'REGULAR' },
  { value: 'job_order', label: 'Certificate of Job Order', category: 'REGULAR' },
  { value: 'business_registration', label: 'Certificate of Business Registration', category: 'REGULAR' },
  { value: 'pwd_id', label: 'PWD ID Certificate', category: 'REGULAR' },
  { value: 'access_pass_pldt', label: 'PLDT Access Pass Certificate', category: 'REGULAR' },
  { value: 'lost_sim_card', label: 'Certificate for Lost SIM Card', category: 'REGULAR' },
  { value: 'id_purposes', label: 'Certificate for ID Purposes', category: 'REGULAR' },
  { value: 'leave_of_credit', label: 'Certificate of Leave of Credit', category: 'REGULAR' },
  { value: 'billing_address', label: 'Billing Address Certificate', category: 'REGULAR' },
  { value: 'tondo_sports_complex_permit', label: 'Tondo Sports Complex Permit Certificate', category: 'REGULAR' },
  { value: 'over_night_parking', label: 'Over Night Parking Certificate', category: 'REGULAR' },
  { value: 'guardian', label: 'Guardian Certificate', category: 'REGULAR' },
  { value: 'sss_pension_loan', label: 'Certificate of SSS Pension Loan', category: 'REGULAR' },
  { value: 'renewal_solo_parent_id', label: 'Certificate of Solo Parent ID Renewal', category: 'REGULAR' },
  { value: 'livelihood_program', label: 'Livelihood Program Certificate', category: 'REGULAR' },
  { value: 'housing', label: 'Housing Certificate', category: 'REGULAR' },
  { value: 'livelihood_assistance', label: 'Certificate of Livelihood Assistance', category: 'REGULAR' },
  { value: 'pnpa', label: 'PNPA Certificate', category: 'REGULAR' },
  { value: 'pao', label: 'PAO Certificate', category: 'REGULAR' },
  { value: 'car_loan', label: 'Certificate of Car Loan', category: 'REGULAR' },
  { value: 'bjmp', label: 'BJMP Certificate', category: 'REGULAR' },
  { value: 'masco', label: 'MASCO Certificate', category: 'REGULAR' },
  { value: 'building_renovation', label: 'Certificate of Building Renovation', category: 'REGULAR' },
  { value: 'teaching', label: 'Teaching Certificate', category: 'REGULAR' },
  { value: 'toda_permit', label: 'TODA Permit Certificate', category: 'REGULAR' },
  { value: 'wiring_permit', label: 'Wiring Permit Certificate', category: 'REGULAR' },
  { value: 'dfa', label: 'DFA Certificate', category: 'REGULAR' },
  { value: 'probation', label: 'Probation Certificate', category: 'REGULAR' },
  { value: 'visa', label: 'Visa Certificate', category: 'REGULAR' },
  { value: 'educational', label: 'Certificate for Educational Purpose', category: 'REGULAR' },
  { value: 'training_livelihood', label: 'Certificate of Training for Livelihood', category: 'REGULAR' },
  { value: 'pnp_requirement', label: 'PNP Requirement Certificate', category: 'REGULAR' },
  { value: 'mayors_clearance', label: 'Mayors Clearance Certificate', category: 'REGULAR' },
  { value: 'ltopf_ptcfor', label: 'LTOPF/PTCFOR Certificate', category: 'REGULAR' },
  { value: 'rehab', label: 'Rehabilitation Certificate', category: 'REGULAR' },
  { value: 'lost_school_id', label: 'Certificate for Lost School ID', category: 'REGULAR' },
  { value: 'alternative_learning_system', label: 'Alternative Learning System Certificate', category: 'REGULAR' },
  { value: 'dental_assistance', label: 'Certificate of Dental Assistance', category: 'REGULAR' },
  { value: 'travel', label: 'Travel Certificate', category: 'REGULAR' },
  { value: 'cohabitation', label: 'Cohabitation Certificate', category: 'REGULAR' },
  { value: 'bfp', label: 'BFP Certificate', category: 'REGULAR' },
  { value: 'marriage_license', label: 'Marriage License Certificate', category: 'REGULAR' },
  { value: 'i_bike', label: 'I-Bike Certificate', category: 'REGULAR' },
  { value: 'no_income', label: 'Certificate of No Income', category: 'REGULAR' },
  { value: 'ltfrb', label: 'LTFRB Certificate', category: 'REGULAR' },
  { value: 'nbi_first_time_jobseeker', label: 'NBI Certificate (First-Time Jobseeker)', category: 'REGULAR' },
  { value: 'police_clearance_first_time_jobseeker', label: 'Police Clearance (First-Time Jobseeker)', category: 'REGULAR' },
  { value: 'tin_first_time_jobseeker', label: 'TIN Certificate (First-Time Jobseeker)', category: 'REGULAR' },
  { value: 'sss_first_time_jobseeker', label: 'SSS Certificate (First-Time Jobseeker)', category: 'REGULAR' },
  { value: 'nso_first_time_jobseeker', label: 'NSO Certificate (First-Time Jobseeker)', category: 'REGULAR' },
  { value: 'owwa', label: 'OWWA Certificate', category: 'REGULAR' },
  { value: 'ltof', label: 'LTOF Certificate', category: 'REGULAR' },
  { value: 'social_amelioration', label: 'Certificate of Social Amelioration', category: 'REGULAR' },
  { value: 'lost_atm_4ps', label: 'Certificate for Lost ATM 4PS', category: 'REGULAR' },
  { value: 'self_employed', label: 'Certificate of Self-Employment', category: 'REGULAR' },
  { value: 'couples_pass', label: 'Couples Pass Certificate', category: 'REGULAR' },
  { value: 'pnp_promotion', label: 'PNP Promotion Certificate', category: 'REGULAR' },
  { value: 'pdea', label: 'Philippine Drug Enforcement Agency Certificate', category: 'REGULAR' },
  { value: 'manila_teacher', label: 'Manila Teacher Certificate', category: 'REGULAR' },
  { value: 'financial_aid', label: 'Certificate of Financial Aid', category: 'REGULAR' },
  { value: 'renewal_pwd_id', label: 'Certificate of PWD ID Renewal', category: 'REGULAR' },
  { value: 'pnp_claims', label: 'PNP Claims Certificate', category: 'REGULAR' },
  { value: 'claiming_financial_cash_assistance_pwd', label: 'Certificate for Claiming Financial Cash Assistance (PWD)', category: 'REGULAR' },
  { value: 'claiming_financial_cash_assistance_solo_parents', label: 'Certificate for Claiming Financial Cash Assistance (Solo Parents)', category: 'REGULAR' },
  { value: 'released_mdsw', label: 'Certificate of Released MDSW', category: 'REGULAR' },
  { value: 'malacanang', label: 'Malacanang Certificate', category: 'REGULAR' },
  { value: 'tesda_requirement', label: 'TESDA Requirement Certificate', category: 'REGULAR' },
  { value: 'motorcycle_white', label: 'Certificate of Motorcycle (White)', category: 'REGULAR' },
  { value: 'residential_vendor', label: 'Certificate of Residential Vendor', category: 'REGULAR' },
  { value: 'tax_exemption_regular', label: 'Certificate of Tax Exemption', category: 'REGULAR' },
  { value: 'vendor_regular', label: 'Vendor Certificate', category: 'REGULAR' },
  { value: 'ayuda_manila_ecq_2021', label: 'Certificate of Ayuda Manila (ECQ 2021)', category: 'REGULAR' },
  { value: 'pay_maya', label: 'PayMaya Certificate', category: 'REGULAR' },
  { value: 'ayuda_2021_ecq', label: 'Certificate of Ayuda 2021 (ECQ)', category: 'REGULAR' },
  { value: 'wheelchair', label: 'Wheelchair Certificate', category: 'REGULAR' },
  { value: 'electric_bike', label: 'Certificate of Electric Bike', category: 'REGULAR' },
  { value: 'passport_renewal', label: 'Certificate of Passport Renewal', category: 'REGULAR' },
  { value: 'sap_school', label: 'SAP School Certificate', category: 'REGULAR' },
  { value: 'for_grant_solo_parent_ordinance_8565', label: 'Certificate - Solo Parent Ordinance 8565', category: 'REGULAR' },
  { value: 'for_grant_pwd_ordinance_8565', label: 'Certificate - PWD Ordinance 8565', category: 'REGULAR' },
  { value: 'lost_pay_maya_id', label: 'Certificate for Lost PayMaya ID', category: 'REGULAR' },
  { value: 'bank_loan', label: 'Certificate of Bank Loan', category: 'REGULAR' },
  { value: 'funeral_regular', label: 'Funeral Certificate', category: 'REGULAR' },
  { value: 'out_of_school_youth', label: 'Certificate of Out-of-School Youth', category: 'REGULAR' },
  { value: 'educ_assistance_merriel_balasta', label: 'Certificate of Educational Assistance', category: 'REGULAR' },
  { value: 'national_id', label: 'National ID Certificate', category: 'REGULAR' },
  { value: 'social_pension_regular', label: 'Certificate of Social Pension', category: 'REGULAR' },
  { value: 'house_renovation_regular', label: 'Certificate of House Renovation', category: 'REGULAR' },
  { value: 'mse_personal_collection', label: 'Certificate of MSE/Personal Collection', category: 'REGULAR' },

  // INDIGENT
  { value: 'indigenty', label: 'INDIGENT', category: 'INDIGENT' },
  { value: 'indigent_4ps', label: 'for 4 P\'s', category: 'INDIGENT' },
  { value: 'indigent_medical', label: 'MEDICAL', category: 'INDIGENT' },
  { value: 'indigent_fhm_insurance_card', label: 'for FHM INSURANCE CARD', category: 'INDIGENT' },
  { value: 'indigent_pcso', label: 'PCSO', category: 'INDIGENT' },
  { value: 'indigent_dswd', label: 'DSWD', category: 'INDIGENT' },
  { value: 'indigent_employment', label: 'EMPLOYMENT', category: 'INDIGENT' },
  { value: 'indigent_legal', label: 'LEGAL', category: 'INDIGENT' },
  { value: 'indigent_scholarship', label: 'SCHOLARSHIP', category: 'INDIGENT' },
  { value: 'indigent_dswd_allowance', label: 'DSWD ALLOWANCE', category: 'INDIGENT' },
  { value: 'indigent_medical_pcso', label: 'MEDICAL / PCSO', category: 'INDIGENT' },
  { value: 'indigent_spes', label: 'SPES', category: 'INDIGENT' },
  { value: 'indigent_school', label: 'SCHOOL', category: 'INDIGENT' },
  { value: 'indigent_medical_assistance_4ps', label: 'MEDICAL ASSISTANCE / 4 P\'s', category: 'INDIGENT' },
  { value: 'indigent_orange_card', label: 'ORANGE CARD', category: 'INDIGENT' },
  { value: 'indigent_medical_assistance', label: 'MEDICAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_financial_assistance', label: 'FINANCIAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_burial_assistance', label: 'BURIAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_tupad_program', label: 'TUPAD PROGRAM', category: 'INDIGENT' },
  { value: 'indigent_dole', label: 'DOLE', category: 'INDIGENT' },
  { value: 'indigent_ched', label: 'CHED', category: 'INDIGENT' },
  { value: 'indigent_for_residencial', label: 'FOR RESIDENCIAL', category: 'INDIGENT' },
  { value: 'indigent_social_pension', label: 'SOCIAL PENSION', category: 'INDIGENT' },
  { value: 'indigent_educational_assistance', label: 'EDUCATIONAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_enrollment', label: 'ENROLLMENT', category: 'INDIGENT' },
  { value: 'indigent_residential', label: 'RESIDENTIAL', category: 'INDIGENT' },
  { value: 'indigent_sss', label: 'SSS', category: 'INDIGENT' },
  { value: 'indigent_medical_financial_assistance', label: 'MEDICAL/FINANCIAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_c4w', label: 'C4W', category: 'INDIGENT' },
  { value: 'indigent_proof_no_income', label: 'PROOF OF NO INCOME', category: 'INDIGENT' },
  { value: 'indigent_proof_residency', label: 'PROOF OF RESIDENCY', category: 'INDIGENT' },
  { value: 'indigent_person_with_disability', label: 'PERSON WITH DISABILITY', category: 'INDIGENT' },
  { value: 'indigent_medical_financial_asst', label: 'MEDICAL/FINANCIAL ASST', category: 'INDIGENT' },
  { value: 'indigent_itr', label: 'ITR', category: 'INDIGENT' },
  { value: 'indigent_proof_low_income', label: 'PROOF OF LOW INCOME', category: 'INDIGENT' },
  { value: 'indigent_philhealth_mdr', label: 'PHILHEALTH / MDR', category: 'INDIGENT' },
  { value: 'indigent_tax_exemption', label: 'TAX EXEMPTION', category: 'INDIGENT' },
  { value: 'indigent_renewal_passport', label: 'RENEWAL OF PASSPORT', category: 'INDIGENT' },
  { value: 'indigent_pwd_id', label: 'PWD ID', category: 'INDIGENT' },
  { value: 'indigent_sss_medical_assistance', label: 'SSS/ MEDICAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_sss_disability', label: 'SSS/ DISABILITY', category: 'INDIGENT' },
  { value: 'indigent_passport_application', label: 'PASSPORT APPLICATION', category: 'INDIGENT' },
  { value: 'indigent_dental', label: 'DENTAL', category: 'INDIGENT' },
  { value: 'indigent_mdsw', label: 'MDSW', category: 'INDIGENT' },
  { value: 'indigent_single_parent', label: 'SINGLE PARENT', category: 'INDIGENT' },
  { value: 'indigent_sports', label: 'SPORTS', category: 'INDIGENT' },
  { value: 'indigent_burial_financial_assistance', label: 'BURIAL/FINANCIAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_senior', label: 'SENIOR', category: 'INDIGENT' },
  { value: 'indigent_medical_assistance_mri', label: 'MEDICAL ASSISTANCE FOR MRI', category: 'INDIGENT' },
  { value: 'indigent_2d_echo', label: '2D ECHO', category: 'INDIGENT' },
  { value: 'indigent_24_hour_holter_monitor', label: '24 - HOUR HOLTER MONITOR', category: 'INDIGENT' },
  { value: 'indigent_capital_assistance', label: 'CAPITAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_hospital', label: 'HOSPITAL', category: 'INDIGENT' },
  { value: 'indigent_heart_center', label: 'HEART CENTER', category: 'INDIGENT' },
  { value: 'indigent_philhealth', label: 'PHILHEALTH', category: 'INDIGENT' },
  { value: 'indigent_summer_job', label: 'SUMMER JOB', category: 'INDIGENT' },
  { value: 'indigent_dswd_social_pension', label: 'DSWD SOCIAL PENSION', category: 'INDIGENT' },
  { value: 'indigent_housing_assistance', label: 'HOUSING ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_senior_social_pension', label: 'SENIOR SOCIAL PENSION', category: 'INDIGENT' },
  { value: 'indigent_medical_assistance_dswd', label: 'MEDICAL ASSISTANCE FOR DSWD', category: 'INDIGENT' },
  { value: 'indigent_doh', label: 'DOH', category: 'INDIGENT' },
  { value: 'indigent_dswd_4ps', label: 'DSWD for 4P\'s', category: 'INDIGENT' },
  { value: 'indigent_electric_tricycle_livelihood', label: 'ELECTRIC TRICYCLE LIVELIHOOD PROJECT', category: 'INDIGENT' },
  { value: 'indigent_kadamay', label: 'KADAMAY', category: 'INDIGENT' },
  { value: 'indigent_pwd', label: 'PWD', category: 'INDIGENT' },
  { value: 'indigent_ust_hospital_bills', label: 'UST HOSPITAL BILLS', category: 'INDIGENT' },
  { value: 'indigent_prosthetic_leg', label: 'PROSTHETIC LEG', category: 'INDIGENT' },
  { value: 'indigent_funeral_assistance', label: 'FUNERAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_sandigan_bayan', label: 'SANDIGAN BAYAN', category: 'INDIGENT' },
  { value: 'indigent_solo_parent_id', label: 'SOLO PARENT ID', category: 'INDIGENT' },
  { value: 'indigent_manila_city_hall', label: 'MANILA CITY HALL', category: 'INDIGENT' },
  { value: 'indigent_confirmation', label: 'CONFIRMATION', category: 'INDIGENT' },
  { value: 'indigent_dswd_financial_assistance', label: 'DSWD FINANCIAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_therapy', label: 'THERAPHY', category: 'INDIGENT' },
  { value: 'indigent_medical_supplies', label: 'MEDICAL ASSISTANCE W/ MEDICAL SUPPLIES', category: 'INDIGENT' },
  { value: 'indigent_medical_supplies2', label: 'MEDICAL ASSIST.W/MEDICAL SUPPLIES', category: 'INDIGENT' },
  { value: 'indigent_no_income', label: 'NO INCOME', category: 'INDIGENT' },
  { value: 'indigent_out_of_school_youth', label: 'OUT OF SCHOOL YOUTH', category: 'INDIGENT' },
  { value: 'indigent_birth_certificate', label: 'BIRTH CERTIFICATE', category: 'INDIGENT' },
  { value: 'indigent_work', label: 'EMPLOYMENT / WORK', category: 'INDIGENT' },
  { value: 'indigent_medicine_assistance', label: 'MEDICINE ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_educational_financial_assistance', label: 'EDUCATIONAL/FINANCIAL ASSISTANCE', category: 'INDIGENT' },
  { value: 'indigent_swa', label: 'SWA', category: 'INDIGENT' },
  { value: 'indigent_dole_tupad', label: 'DOLE TUPAD', category: 'INDIGENT' },
  { value: 'indigent_rehab', label: 'REHAB', category: 'INDIGENT' },
  { value: 'indigent_dog_bite', label: 'DOG BITE', category: 'INDIGENT' },
  { value: 'indigent_wheel_chair', label: 'WHEEL CHAIR', category: 'INDIGENT' },
  { value: 'indigent_caritas', label: 'CARITAS', category: 'INDIGENT' },

  // SENIOR
  { value: 'senior_id', label: 'SENIOR ID', category: 'SENIOR' },
  { value: 'senior_meralco', label: 'MERALCO', category: 'SENIOR' },
  { value: 'senior_dswd', label: 'DSWD', category: 'SENIOR' },
  { value: 'senior_laboratory_assistance', label: 'LABORATORY ASSISTANCE', category: 'SENIOR' },
  { value: 'senior_philhealth', label: 'PHILHEALTH', category: 'SENIOR' },
  { value: 'senior_indigent', label: 'INDIGENT', category: 'SENIOR' },
  { value: 'senior_burial_assistance', label: 'BURIAL ASSISTANCE', category: 'SENIOR' },
  { value: 'senior_residential', label: 'RESIDENTIAL', category: 'SENIOR' },
  { value: 'senior_hospital', label: 'HOSPITAL', category: 'SENIOR' },
  { value: 'senior_death_certificate', label: 'DEATH CERTIFICATE', category: 'SENIOR' },
  { value: 'senior_pension_4ps', label: 'PENSION / 4 P\'s', category: 'SENIOR' },
  { value: 'senior_pension', label: 'PENSION', category: 'SENIOR' },
  { value: 'senior_dswd_pension', label: 'DSWD PENSION', category: 'SENIOR' },
  { value: 'senior_sss_pension', label: 'SSS PENSION', category: 'SENIOR' },
  { value: 'senior_social_pension', label: 'SOCIAL PENSION', category: 'SENIOR' },
  { value: 'senior_job_fair', label: 'JOB FAIR', category: 'SENIOR' },
  { value: 'senior_ltopf', label: 'LTOPF', category: 'SENIOR' },
  { value: 'senior_civil_leave', label: 'CIVIL LEAVE', category: 'SENIOR' },
  { value: 'senior_calamity_leave', label: 'CALAMITY LEAVE', category: 'SENIOR' },
  { value: 'senior_medical_assistance', label: 'MEDICAL ASSISTANCE', category: 'SENIOR' },

  // PERMIT
  { value: 'permit', label: 'PERMIT', category: 'PERMIT' },
  { value: 'permit_house_renovation', label: 'FOR HOUSE RENOVATION', category: 'PERMIT' },
  { value: 'permit_residential_demolition', label: 'FOR RESIDENTIAL DEMOLITION', category: 'PERMIT' },
  { value: 'permit_construction_residential', label: 'FOR CONSTRUCTION OF RESIDENTIAL BUILDING', category: 'PERMIT' },
  { value: 'permit_building_renovation', label: 'BUILDING RENOVATION', category: 'PERMIT' },
  { value: 'permit_2storey_residence_renovation', label: '2 - STOREY RESIDENCE RENOVATION', category: 'PERMIT' },
  { value: 'permit_2storey_residence_repair', label: '2 - STOREY RESIDENCE REPAIR', category: 'PERMIT' },
  { value: 'permit_sidewall_house_repair', label: 'SIDEWALL HOUSE REPAIR', category: 'PERMIT' },
  { value: 'permit_birthday_event', label: 'BIRTHDAY EVENT', category: 'PERMIT' },
  { value: 'permit_repair', label: 'REPAIR PERMIT', category: 'PERMIT' },
  { value: 'permit_4storey_residence_renovation', label: '4-STROEY RESIDENCE RENOVATION', category: 'PERMIT' },

  // BUSINESS
  { value: 'business_permit', label: 'BUSINESS PERMIT', category: 'BUSINESS' },
  { value: 'business_renewal', label: 'BUSINESS RENEWAL', category: 'BUSINESS' },
  { value: 'business_application', label: 'BUSINESS APPLICATION', category: 'BUSINESS' },
  { value: 'business_closure', label: 'CLOSURE', category: 'BUSINESS' },

  // ID
  { value: 'brgy_id', label: 'BRGY. ID', category: 'ID' },
  { value: 'cedula', label: 'CEDULA', category: 'ID' },

  // OTHERS
  { value: 'pwd_others', label: 'PWD', category: 'OTHERS' },

  // COVID19
  { value: 'covid19_travel', label: 'TRAVEL', category: 'COVID19' },
  { value: 'covid19_employment', label: 'EMPLOYMENT', category: 'COVID19' },

  // RAPID
  { value: 'rapid_employment', label: 'EMPLOYMENT', category: 'RAPID' },
  { value: 'rapid_travel', label: 'TRAVEL', category: 'RAPID' },

  // QUARANTINE
];

const CERTIFICATE_TYPE_OPTIONS = ['REGULAR', 'BUSINESS', 'SENIOR/INDIGENT'];

const INITIAL_PURPOSE_OPTIONS = {
  REGULAR: [
    'Barangay Clearance',
    'Police/NBI Clearance',
    'Access Pass',
    'Abroad',
    'Scholarship',
    'School Requirement',
    'Medical Assistance',
    'Financial Assistance',
    'Burial Assistance',
    'Government Transaction',
    'Proof of Residency',
    'Legal Requirement',
    'Employment',
    '4Ps',
  ],
  BUSINESS: [
    'Business Permit',
    'Business Renewal',
    'Business Closure',
    'Barangay Business Clearance',
  ],
  'SENIOR/INDIGENT': [
    'Senior Citizen Benefits',
    'Indigency Assistance',
    'Medical Assistance',
    'Financial Assistance',
    'Social Pension',
  ],
};

const TEMPLATE_TITLES = {
  REGULAR: 'BARANGAY CLEARANCE',
  BUSINESS: 'BUSINESS PERMIT',
  'SENIOR/INDIGENT': 'CERTIFICATE OF INDIGENCY',
};

const getTemplateTitle = (label) => {
  return TEMPLATE_TITLES[label] || (label || 'Certificate').toUpperCase();
};

const getCategory = (label) => {
  if (label === 'REGULAR') return 'REGULAR';
  if (label === 'BUSINESS') return 'BUSINESS';
  if (label === 'SENIOR/INDIGENT') return 'INDIGENT';
  return 'REGULAR';
};

const CertificatesPage = () => {
  const [residents, setResidents] = useState([]);
  const [selectedResidentId, setSelectedResidentId] = useState('');
  const [certType, setCertType] = useState('REGULAR');
  const [purpose, setPurpose] = useState('');
  const [purposeInput, setPurposeInput] = useState('');
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [barangayName, setBarangayName] = useState('Barangay Sample');
  const [municipality, setMunicipality] = useState('Sample City');
  const [province, setProvince] = useState('Sample Province');
  const [captainName, setCaptainName] = useState('');
  const [secretaryName, setSecretaryName] = useState('');
  const [placeIssued, setPlaceIssued] = useState('Barangay Hall');
  const [orNumber, setOrNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  
  // Purpose management
  const [purposeOptions, setPurposeOptions] = useState(INITIAL_PURPOSE_OPTIONS);
  const [showPurposeManager, setShowPurposeManager] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('REGULAR');
  const [editPurpose, setEditPurpose] = useState('');
  const [editPurposeIndex, setEditPurposeIndex] = useState(null);

  // ---- NEW: officials state comes BEFORE effects that use it
  const [officials, setOfficials] = useState([]);

  // Load residents
  useEffect(() => {
    const loadResidents = async () => {
      try {
        const res = await api.get('/residents');
        setResidents(res.data || []);
      } catch (err) {
        console.error('Error loading residents', err);
        setError('Failed to load residents.');
      }
    };
    loadResidents();
  }, []);

  // Load barangay profile and officials
  useEffect(() => {
    const loadProfileAndOfficials = async () => {
      try {
        const res = await api.get('/barangay-profile');
        if (res.data) {
          setBarangayName(res.data.barangay_name);
          setMunicipality(res.data.municipality);
          setProvince(res.data.province);
          setPlaceIssued(res.data.place_issued || 'Barangay Hall');
        }
      } catch (err) {
        console.error('Error loading barangay profile', err);
      }
      try {
        const res = await api.get('/officials');
        setOfficials(res.data || []);
      } catch (err) {
        console.error('Error loading officials', err);
      }
    };
    loadProfileAndOfficials();
  }, []);

  // When officials change, auto-set captain & secretary names
  useEffect(() => {
    if (!officials.length) return;

    const captain =
      officials.find(
        (o) => o.is_captain || o.position === 'Punong Barangay'
      ) || null;
    const secretary =
      officials.find(
        (o) => o.is_secretary || o.position === 'Barangay Secretary'
      ) || null;

    if (captain) setCaptainName(captain.full_name);
    if (secretary) setSecretaryName(secretary.full_name);
  }, [officials]);

  const selectedResident = useMemo(
    () => residents.find((r) => String(r.id) === String(selectedResidentId)),
    [residents, selectedResidentId]
  );

  const buildFullName = (r) => {
    if (!r) return '';
    const parts = [
      r.first_name,
      r.middle_name ? `${r.middle_name.charAt(0)}.` : '',
      r.last_name,
      r.suffix || '',
    ].filter(Boolean);
    return parts.join(' ');
  };

  // Calculate age from birthday
  const calculateAge = (birthDate) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const buildCertificateBody = () => {
    if (!selectedResident) return '';

    const fullName = buildFullName(selectedResident);
    const address = selectedResident.address || `${barangayName}, ${municipality}, ${province}`;
    const birthday = selectedResident.date_of_birth ? formatDate(selectedResident.date_of_birth) : '';
    const age = selectedResident.date_of_birth ? calculateAge(selectedResident.date_of_birth) : null;
    const category = getCategory(certType);

    // REGULAR TEMPLATE
    if (category === 'REGULAR') {
      let body = `This is to certify according to the records available in this barangay, the person whose details are indicated below, to wit;\n\n`;
      body += `NAME: ${fullName}\n\n`;
      if (address) body += `Address: ${address}\n\n`;
      if (birthday) body += `Birthday: ${birthday}\n\n`;
      if (age !== null) body += `Age: ${age}\n\n`;
      body += `Remarks: A bonafide resident of ${barangayName}, ${municipality}, ${province} and is known with a Good Moral Character with no derogatory record in our community.\n\n`;
      body += `This certification is being issued upon the request of the above-named person for ${purpose || 'whatever legal purpose it may serve'}.`;
      return body;
    }

    // BUSINESS TEMPLATE
    if (category === 'BUSINESS') {
      let body = `${barangayName}, hereby issues its clearance for the year ${new Date().getFullYear()}\n\n`;
      body += `Name: ${fullName}\n\n`;
      if (address) body += `Business Address: ${address}\n\n`;
      body += `Nature of Business: ${purpose || 'Not specified'}\n\n`;
      body += `Subject to the following conditions:\n`;
      body += `1. Permittee must not violate any existing law and ordinances.\n`;
      body += `2. Must comply all the requirements as required both by this office and agency or office of which this clearance is submit.\n`;
      body += `3. Others: _________________________________________________\n\n`;
      body += `Given this ${new Date().getDate()} day of ${new Date().toLocaleDateString('en-PH', { month: 'long' })} ${new Date().getFullYear()}, at the Office of the Barangay Chairman, ${barangayName}, ${municipality}, ${province}.`;
      return body;
    }

    // SENIOR/INDIGENT TEMPLATE
    if (category === 'INDIGENT') {
      let body = `This is to certify that ${fullName} of legal age, `;
      if (age !== null) body += `${age} years old, `;
      body += `is a bonafide resident of ${barangayName}, ${municipality}, ${province} address at ${address} `;
      body += `and is known with a Good Moral Character; law abiding citizen, has no derogatory record and is an INDIGENT in our community.\n\n`;
      body += `This certification is being issued upon the request of aforementioned to support ${purpose || 'requirement purpose only'}.\n\n`;
      body += `Signed this ${new Date().getDate()} day of ${new Date().toLocaleDateString('en-PH', { month: 'long' })} ${new Date().getFullYear()}, at the Office of the Barangay Chairman, ${barangayName}, ${municipality}, ${province}.`;
      return body;
    }

    // DEFAULT FALLBACK
    return `This is to certify that ${fullName} is a bonafide resident of ${barangayName}, ${municipality}, ${province}.`;
  };

  const certificateBody = useMemo(buildCertificateBody, [
    selectedResident,
    certType,
    purpose,
    barangayName,
    municipality,
    province,
  ]);

  const handleGeneratePdf = () => {
    setError('');

    if (!selectedResident) {
      setError('Please select a resident.');
      return;
    }

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'A4',
    });

    // Load background image first
    const bgImage = new Image();
    bgImage.onload = function() {
      try {
        // Convert image to canvas to get image data
        const canvas = document.createElement('canvas');
        canvas.width = bgImage.naturalWidth;
        canvas.height = bgImage.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(bgImage, 0, 0);
        const imgData = canvas.toDataURL('image/jpeg');
        
        // Add background image to PDF
        doc.addImage(imgData, 'JPEG', 0, 0, 210, 297);
      } catch (error) {
        console.log('Could not add background image:', error);
      }

      // A4 dimensions: 210mm x 297mm
      // Match the preview exactly with proper scaling
      const pageWidth = 210;
      const leftMargin = 25;  // Match preview padding
      const rightMargin = 15;
      const contentWidth = pageWidth - leftMargin - rightMargin;
      const centerX = pageWidth / 2;
      
      let cursorY = 55; // Start position (matches preview layout)
      
      // Set font for entire document
      doc.setFont('times', 'normal');
      
      // Title - 4.75mm height (14pt equivalent)
      doc.setFont('times', 'bold');
      doc.setFontSize(14);
      doc.text(getTemplateTitle(certType), centerX, cursorY, { align: 'center', maxWidth: contentWidth });
      cursorY += 8;
      doc.setFont('times', 'normal');
      
      // Body text - 3.2mm height (11pt)
      const bodyText = certificateBody;
      doc.setFontSize(11);
      doc.setFont('times', 'normal');
      const bodyLines = doc.splitTextToSize(bodyText, contentWidth);
      
      // Add body with proper line spacing (1.6 = 5.7mm per line at 11pt)
      bodyLines.forEach((line, idx) => {
        doc.text(line, leftMargin, cursorY);
        cursorY += 5.7;
      });
      
      cursorY += 8; // Extra spacing before footer
      
      // Issue information - 2.8mm height (10pt)
      doc.setFontSize(9.5);
      const issueText = `Issued this ${new Date(issueDate).toLocaleDateString('en-PH', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })} at ${placeIssued}, ${barangayName}, ${municipality}, ${province}.`;
      const issueLines = doc.splitTextToSize(issueText, contentWidth);
      issueLines.forEach((line) => {
        doc.text(line, leftMargin, cursorY);
        cursorY += 4.5;
      });
      
      cursorY += 2;
      
      // OR/Amount info if present
      if (orNumber || amount) {
        doc.setFontSize(8.5);
        const orText = `OR No.: ${orNumber || 'N/A'} ${amount ? ` | Amount: ₱${amount}` : ''}`;
        doc.text(orText, leftMargin, cursorY);
        cursorY += 4;
      }
      
      cursorY += 15; // Spacing before signatures
      
      // Signature section
      doc.setFontSize(10);
      doc.setFont('times', 'normal');
      const signatureLineY = cursorY;
      const signatureLineLength = 40;
      
      // Left signature (Punong Barangay)
      const leftSignX = centerX - 40;
      doc.line(leftSignX - signatureLineLength/2, signatureLineY, leftSignX + signatureLineLength/2, signatureLineY);
      
      doc.setFontSize(9);
      doc.setFont('times', 'bold');
      doc.text(captainName.toUpperCase(), leftSignX, signatureLineY + 7, { align: 'center', maxWidth: 50 });
      doc.setFont('times', 'normal');
      doc.setFontSize(8);
      doc.text('Punong Barangay', leftSignX, signatureLineY + 12, { align: 'center', maxWidth: 50 });
      
      // Right signature (Barangay Secretary)
      const rightSignX = centerX + 40;
      doc.setFontSize(10);
      doc.line(rightSignX - signatureLineLength/2, signatureLineY, rightSignX + signatureLineLength/2, signatureLineY);
      
      doc.setFontSize(9);
      doc.setFont('times', 'bold');
      doc.text(secretaryName.toUpperCase(), rightSignX, signatureLineY + 7, { align: 'center', maxWidth: 50 });
      doc.setFont('times', 'normal');
      doc.setFontSize(8);
      doc.text('Barangay Secretary', rightSignX, signatureLineY + 12, { align: 'center', maxWidth: 50 });

      const fileName = `certificate_${certType}_${buildFullName(
        selectedResident
      )
        .replace(/\s+/g, '_')
        .toLowerCase()}.pdf`;

      doc.save(fileName);
    };

    bgImage.onerror = function() {
      console.log('Failed to load background image');
      setError('Could not load background template. PDF will be generated without background.');
      // Continue with PDF generation even if background fails
    };

    bgImage.src = '/certificate-bg.jpg';
  };

  const [certTypeInput, setCertTypeInput] = useState('REGULAR');
  const [residentInput, setResidentInput] = useState('');
  
  const currentPurposeOptions = purposeOptions[certType] || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'resident') {
      setSelectedResidentId(value);
    } else {
      // For other fields, use the corresponding setter function
      const setters = {
        certType: setCertType,
        purpose: setPurpose,
        issueDate: setIssueDate,
        placeIssued: setPlaceIssued,
        orNumber: setOrNumber,
        amount: setAmount,
      };
      setters[name](value);
    }
  };

  // Certificate Type field using Autocomplete (type-to-search + dropdown)
  const certificateTypeField = (
    <Autocomplete
      freeSolo
      fullWidth
      options={CERTIFICATE_TYPE_OPTIONS}
      value={certType || null}
      inputValue={certTypeInput}
      onInputChange={(_, val) => setCertTypeInput(val)}
      onChange={(_, val) => {
        const newType = val || '';
        setCertType(newType);
        setCertTypeInput(newType);
        setPurpose(''); // Clear purpose when certificate type changes
      }}
      getOptionLabel={(option) => option || ''}
      sx={{ width: '100%', minWidth: 400 }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Certificate Type"
          placeholder="Type or select certificate type"
          fullWidth
        />
      )}
    />
  );

  return (
    <div>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box
          component="img"
          src="/brgy-logo.png"
          alt="Barangay Logo"
          sx={{
            width: 45,
            height: 45,
            objectFit: 'contain',
          }}
        />
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Barangay Certificates
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, alignItems: 'flex-start' }}>
        {/* Left side: form */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Paper sx={{ p: 2, mb: 2 }} elevation={2}>
            <Typography variant="h6" gutterBottom>
              Resident
            </Typography>

            <Autocomplete
              freeSolo
              fullWidth
              options={residents}
              value={residents.find(r => r.id === selectedResidentId) || null}
              inputValue={residentInput}
              onInputChange={(_, val) => setResidentInput(val || '')}
              onChange={(_, resident) => {
                if (resident) {
                  setSelectedResidentId(resident.id);
                  setResidentInput(`${resident.last_name}, ${resident.first_name}`);
                } else {
                  setSelectedResidentId('');
                }
              }}
              getOptionLabel={(option) => option ? `${option.last_name}, ${option.first_name}` : ''}
              sx={{ width: '100%', minWidth: 300 }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Resident"
                  placeholder="Type or select resident"
                  required
                  fullWidth
                />
              )}
            />
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }} elevation={2}>
            <Typography variant="h6" gutterBottom>
              Certificate Type
            </Typography>
            {certificateTypeField}
            
            <Box sx={{ mt: 2 }}>
              <Autocomplete
                freeSolo
                fullWidth
                options={currentPurposeOptions}
                value={purpose || null}
                inputValue={purposeInput}
                onInputChange={(_, val) => setPurposeInput(val || '')}
                onChange={(_, val) => {
                  setPurpose(val || '');
                  setPurposeInput(val || '');
                }}
                getOptionLabel={(option) => option || ''}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Purpose"
                    placeholder="Type or select purpose"
                    fullWidth
                  />
                )}
              />
            </Box>
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }} elevation={2}>
            <Typography variant="h6" gutterBottom>
              Certificate Details
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: 2,
              }}
            >
              <TextField
                label="Issue Date"
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="Place of Issuance"
                value={placeIssued}
                onChange={(e) => setPlaceIssued(e.target.value)}
                fullWidth
              />

              <TextField
                label="OR Number"
                value={orNumber}
                onChange={(e) => setOrNumber(e.target.value)}
                fullWidth
              />

              <TextField
                label="Amount (₱)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                fullWidth
              />
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }} elevation={2}>
            <Typography variant="h6" gutterBottom>
              Barangay Header & Officials
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: 2,
              }}
            >
              <TextField
                label="Barangay Name"
                value={barangayName}
                onChange={(e) => setBarangayName(e.target.value)}
                fullWidth
                sx={{ gridColumn: { xs: 'span 1', md: 'span 2' } }}
              />

              <TextField
                label="Municipality / City"
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                fullWidth
              />

              <TextField
                label="Province"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                fullWidth
              />

              <TextField
                label="Punong Barangay"
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                fullWidth
              />

              <TextField
                label="Barangay Secretary"
                value={secretaryName}
                onChange={(e) => setSecretaryName(e.target.value)}
                fullWidth
              />
            </Box>
          </Paper>

          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 2 }}>
              {error}
            </Typography>
          )}

          <div style={{ marginTop: 16, display: 'flex', gap: 16 }}>
            <Button variant="contained" onClick={handleGeneratePdf}>
              Generate PDF
            </Button>
            <Button variant="outlined" onClick={() => setShowPurposeManager(s => !s)}>
              Edit/Add/Delete Purpose
            </Button>
          </div>

          {showPurposeManager && (
            <div style={{ marginTop: 16, background: '#f9f9f9', border: '1px solid #ccc', borderRadius: 8, padding: 16 }}>
              <Typography variant="h6" gutterBottom>Purpose Manager</Typography>
              
              <TextField
                select
                label="Category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                fullWidth
                sx={{ mb: 2 }}
              >
                {CERTIFICATE_TYPE_OPTIONS.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>

              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Purposes in {selectedCategory}:
              </Typography>
              
              <div style={{ maxHeight: 180, overflowY: 'auto', border: '1px solid #ccc', borderRadius: 4, background: '#fff', marginBottom: 8 }}>
                {(purposeOptions[selectedCategory] || []).map((p, idx) => (
                  <div key={p + '-' + idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 8px' }}>
                    <span>{p}</span>
                    <span>
                      <Button size="small" onClick={() => { setEditPurpose(p); setEditPurposeIndex(idx); }}>Edit</Button>
                      <Button size="small" color="error" onClick={() => {
                        const updated = { ...purposeOptions };
                        updated[selectedCategory] = [...updated[selectedCategory]];
                        updated[selectedCategory].splice(idx, 1);
                        setPurposeOptions(updated);
                      }}>Delete</Button>
                    </span>
                  </div>
                ))}
              </div>
              
              <div style={{ display: 'flex', gap: 8 }}>
                <TextField
                  value={editPurpose}
                  onChange={e => setEditPurpose(e.target.value)}
                  placeholder={editPurposeIndex !== null ? 'Edit purpose' : 'Add new purpose'}
                  size="small"
                  sx={{ flex: 1 }}
                />
                {editPurposeIndex !== null ? (
                  <>
                    <Button size="small" variant="contained" onClick={() => {
                      if (editPurpose) {
                        const updated = { ...purposeOptions };
                        updated[selectedCategory] = [...updated[selectedCategory]];
                        updated[selectedCategory][editPurposeIndex] = editPurpose;
                        setPurposeOptions(updated);
                        setEditPurpose('');
                        setEditPurposeIndex(null);
                      }
                    }}>Save</Button>
                    <Button size="small" onClick={() => { setEditPurpose(''); setEditPurposeIndex(null); }}>Cancel</Button>
                  </>
                ) : (
                  <Button size="small" variant="contained" onClick={() => {
                    if (editPurpose && !(purposeOptions[selectedCategory] || []).includes(editPurpose)) {
                      const updated = { ...purposeOptions };
                      updated[selectedCategory] = [...(updated[selectedCategory] || []), editPurpose];
                      setPurposeOptions(updated);
                      setEditPurpose('');
                    }
                  }}>Add</Button>
                )}
              </div>
            </div>
          )}
        </Box>

        {/* Right side: preview */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Paper
            sx={{
              position: 'relative',
              p: 3,
              width: '100%',
              maxWidth: 500,
              minHeight: 600,
              aspectRatio: '210 / 297', // A4 proportion
              backgroundImage: 'url(/certificate-bg.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'top center',
              backgroundRepeat: 'no-repeat',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              boxShadow: '0 2px 12px rgba(0,0,0,0.15)'
            }}
            elevation={3}
          >
            <div style={{ marginTop: 100 }}>
            
              <Typography
                variant="body1"
                align="center"
                sx={{ 
                  textTransform: 'uppercase', 
                  fontWeight: 'bold', 
                  fontSize: '16px',
                  letterSpacing: '1px',
                  mb: 2
                }}
              >
                {getTemplateTitle(certType)}
              </Typography>

              <Typography 
                variant="body2" 
                sx={{ 
                  whiteSpace: 'pre-wrap',
                  textAlign: 'justify', 
                  mb: 2, 
                  fontSize: '11px',
                  lineHeight: '1.6'
                }}
              >
                {selectedResident ? (
                  certificateBody
                ) : (
                  <em>
                    Select a resident and fill in the details on the left to
                    preview the certificate text here.
                  </em>
                )}
              </Typography>

              <Typography variant="body2" sx={{ mb: 1, fontSize: '11px', mt: 1 }}>
                Issued this {new Date(issueDate).toLocaleDateString('en-PH', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })} at {placeIssued}, {barangayName}, {municipality}, {province}.
              </Typography>

              {(orNumber || amount) && (
                <Typography variant="body2" sx={{ mt: 1, fontSize: '10px' }}>
                  OR No.: {orNumber || 'N/A'} {amount ? ` | Amount: ₱${amount}` : ''}
                </Typography>
              )}

              <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <Typography variant="body2" sx={{ fontSize: '10px', fontStyle: 'italic' }}>
                  Punong Barangay: ________________
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '10px', fontStyle: 'italic', mt: 2 }}>
                  Barangay Secretary: ________________
                </Typography>
              </div>
            <div
              sx={{
                mt: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 3,
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <Typography sx={{ textTransform: 'uppercase', fontSize: '11px' }}>
                  {captainName}
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '9px' }}>Punong Barangay</Typography>
              </div>

              <div style={{ textAlign: 'center' }}>
                <Typography sx={{ textTransform: 'uppercase', fontSize: '11px' }}>
                  {secretaryName}
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '9px' }}>Barangay Secretary</Typography>
              </div>
            </div>
            </div> {/* Close spacing box */}
          </Paper>
        </Box>
      </Box>
    </div>
  );
};

export default CertificatesPage;
