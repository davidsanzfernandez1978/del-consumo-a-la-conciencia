from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import hashlib
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'del-consumo-a-la-conciencia-secret-key-2025')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30

app = FastAPI(title="Del Consumo a la Conciencia API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# ===================== MODELS =====================

# Entity Code (for B2B licensing)
class EntityCodeCreate(BaseModel):
    name: str  # Entity name (e.g., "Centro Aurora")
    code: str  # Access code (e.g., "AURORA2025")
    max_users: int = 100  # Max users allowed
    valid_until: Optional[str] = None  # Expiration date
    contact_email: Optional[str] = None
    notes: Optional[str] = None

class EntityCode(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    code: str
    max_users: int = 100
    current_users: int = 0
    valid_until: Optional[str] = None
    contact_email: Optional[str] = None
    notes: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    email: str
    password: str
    profile_type: str = "user"  # "user" or "family"
    user_mode: str = "individual"  # "individual" or "entity" (for showing/hiding sessions)
    entity_code: Optional[str] = None  # Optional entity access code
    name: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    profile_type: str = "user"
    user_mode: str = "individual"  # "individual" = shows sessions, "entity" = hides sessions
    entity_id: Optional[str] = None  # Link to entity if registered with code
    entity_name: Optional[str] = None  # Name of the entity for display
    name: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    onboarding_completed: bool = False

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

# Initial Assessment
class InitialAssessmentCreate(BaseModel):
    relationship_with_consumption: str
    frequency: str
    control_perception: int  # 0-10
    perceived_consequences: List[str]
    motivation_level: int  # 0-10
    wants_orientation: bool
    additional_notes: Optional[str] = None

class InitialAssessment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    relationship_with_consumption: str
    frequency: str
    control_perception: int
    perceived_consequences: List[str]
    motivation_level: int
    wants_orientation: bool
    additional_notes: Optional[str] = None
    assigned_route: str = "explore"
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Weekly Programming
class WeeklyProgramCreate(BaseModel):
    week_start: str
    week_description: str
    personal_objective: str
    family_objective: Optional[str] = None
    couple_objective: Optional[str] = None
    social_objective: Optional[str] = None
    work_objective: Optional[str] = None
    leisure_objective: Optional[str] = None
    risk_moments: str
    risk_strategies: str
    motivation_level: int
    # Estados de cumplimiento de objetivos
    personal_completed: Optional[bool] = False
    family_completed: Optional[bool] = False
    couple_completed: Optional[bool] = False
    social_completed: Optional[bool] = False
    work_completed: Optional[bool] = False
    leisure_completed: Optional[bool] = False

class WeeklyProgram(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    week_start: str
    week_description: str
    personal_objective: str
    family_objective: Optional[str] = None
    couple_objective: Optional[str] = None
    social_objective: Optional[str] = None
    work_objective: Optional[str] = None
    leisure_objective: Optional[str] = None
    risk_moments: str
    risk_strategies: str
    motivation_level: int
    # Estados de cumplimiento de objetivos
    personal_completed: Optional[bool] = False
    family_completed: Optional[bool] = False
    couple_completed: Optional[bool] = False
    social_completed: Optional[bool] = False
    work_completed: Optional[bool] = False
    leisure_completed: Optional[bool] = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Feelings Journal
class FeelingsEntryCreate(BaseModel):
    situation: str
    thoughts: str
    emotions: List[str]
    emotion_intensity: int  # 0-10
    behavior: str
    behavior_type: str  # "approach", "avoidance", "neutral"
    had_consumption: bool
    craving_appeared: bool
    craving_intensity: Optional[str] = None  # "low", "moderate", "high"
    craving_duration: Optional[str] = None
    current_thoughts: str
    current_emotions: List[str]
    learning: str
    different_next_time: str
    current_emotional_intensity: int

class FeelingsEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    situation: str
    thoughts: str
    emotions: List[str]
    emotion_intensity: int
    behavior: str
    behavior_type: str
    had_consumption: bool
    craving_appeared: bool
    craving_intensity: Optional[str] = None
    craving_duration: Optional[str] = None
    current_thoughts: str
    current_emotions: List[str]
    learning: str
    different_next_time: str
    current_emotional_intensity: int
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Risk and Protection Factors
class RiskProtectionCreate(BaseModel):
    situation_name: str
    internal_risks: str
    external_risks: str
    internal_protections: str
    external_protections: str
    personal_reflection: str

class RiskProtection(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    situation_name: str
    internal_risks: str
    external_risks: str
    internal_protections: str
    external_protections: str
    personal_reflection: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Apparently Irrelevant Decisions
class IrrelevantDecisionCreate(BaseModel):
    situation: str
    decision: str
    associated_thought: str
    possible_alternative: str
    future_learning: str

class IrrelevantDecision(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    situation: str
    decision: str
    associated_thought: str
    possible_alternative: str
    future_learning: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Negative Consequences
class NegativeConsequenceCreate(BaseModel):
    memory: str
    emotions_felt: List[str]
    people_involved: Optional[str] = None
    specific_details: str
    current_impact: str

class NegativeConsequence(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    memory: str
    emotions_felt: List[str]
    people_involved: Optional[str] = None
    specific_details: str
    current_impact: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Thought Reconstruction (Reestructuración Cognitiva)
class ThoughtReconstructionCreate(BaseModel):
    situation: str  # Situación que desencadenó el pensamiento
    automatic_thought: str  # Pensamiento automático negativo
    emotions_felt: List[str]  # Emociones que provocó
    emotion_intensity: int  # Intensidad 1-10
    cognitive_distortion: Optional[str] = None  # Tipo de distorsión cognitiva
    evidence_for: Optional[str] = None  # Evidencias a favor del pensamiento
    evidence_against: Optional[str] = None  # Evidencias en contra
    alternative_thought: str  # Pensamiento alternativo más realista
    new_emotion_intensity: Optional[int] = None  # Nueva intensidad emocional

class ThoughtReconstruction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    situation: str
    automatic_thought: str
    emotions_felt: List[str]
    emotion_intensity: int
    cognitive_distortion: Optional[str] = None
    evidence_for: Optional[str] = None
    evidence_against: Optional[str] = None
    alternative_thought: str
    new_emotion_intensity: Optional[int] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Family Record
class FamilyRecordCreate(BaseModel):
    situation: str
    own_emotion: str
    own_thought: str
    reaction: str
    effect_on_relationship: str
    useful_alternative: str

class FamilyRecord(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    situation: str
    own_emotion: str
    own_thought: str
    reaction: str
    effect_on_relationship: str
    useful_alternative: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Trusted People Feedback (3 personas de confianza)
class TrustedPersonCreate(BaseModel):
    person_name: str
    relationship: str  # familiar, amigo, pareja, etc.
    conversation_date: Optional[str] = None
    how_they_see_me: str  # ¿Cómo me ven?
    noticed_changes: str  # ¿Han notado cambios?
    aware_of_consumption: bool  # ¿Conocen mi relación con el consumo?
    how_it_affects_daily_life: str  # ¿Cómo creen que me afecta?
    their_concerns: Optional[str] = None  # Sus preocupaciones
    their_suggestions: Optional[str] = None  # Sus sugerencias
    my_reflection: str  # Mi reflexión después de la conversación

class TrustedPerson(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    person_name: str
    relationship: str
    conversation_date: Optional[str] = None
    how_they_see_me: str
    noticed_changes: str
    aware_of_consumption: bool
    how_it_affects_daily_life: str
    their_concerns: Optional[str] = None
    their_suggestions: Optional[str] = None
    my_reflection: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Future Goals / Ilusiones a medio-largo plazo
class FutureGoalCreate(BaseModel):
    goal_title: str
    goal_description: str
    timeframe: str  # "6_months", "1_year", "2_years", "5_years"
    area: str  # personal, familiar, laboral, salud, social, etc.
    why_important: str  # Por qué es importante para mí
    first_step: Optional[str] = None  # Primer paso para conseguirlo
    obstacles: Optional[str] = None  # Posibles obstáculos
    support_needed: Optional[str] = None  # Apoyo que necesito

class FutureGoal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    goal_title: str
    goal_description: str
    timeframe: str
    area: str
    why_important: str
    first_step: Optional[str] = None
    obstacles: Optional[str] = None
    support_needed: Optional[str] = None
    achieved: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

# User Progress Tracking
class UserProgress(BaseModel):
    user_id: str
    current_phase: int = 1  # 1-8
    phase_1_completed: bool = False  # Auto-chequeo
    phase_2_completed: bool = False  # Personas de confianza
    phase_3_completed: bool = False  # Riesgo y protección
    phase_4_completed: bool = False  # Programaciones
    phase_5_completed: bool = False  # Libreta de sentimientos
    phase_6_unlocked: bool = False  # Herramientas avanzadas
    trusted_people_count: int = 0
    last_updated: datetime = Field(default_factory=datetime.utcnow)

# Self Check (Cuestionario inicial)
class SelfCheckAnswerCreate(BaseModel):
    question_id: int
    answer: bool
    example: Optional[str] = None

class SelfCheckCreate(BaseModel):
    answers: List[SelfCheckAnswerCreate]
    yes_count: int
    interpretation_level: str  # "low", "moderate", "high"

class SelfCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    answers: List[dict]
    yes_count: int
    interpretation_level: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Cravings (Registro de deseos de consumo)
class CravingCreate(BaseModel):
    situation: str
    trigger: Optional[str] = None
    intensity: int  # 1-10
    duration: Optional[str] = None
    what_i_did: Optional[str] = None
    result: Optional[str] = None
    final_intensity: Optional[int] = None

class Craving(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    situation: str
    trigger: Optional[str] = None
    intensity: int
    duration: Optional[str] = None
    what_i_did: Optional[str] = None
    result: Optional[str] = None
    final_intensity: Optional[int] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

# ===================== HELPERS =====================

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="No autorizado")
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token inválido")
        user = await db.users.find_one({"id": user_id})
        if not user:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")

def determine_route(assessment: InitialAssessmentCreate) -> str:
    """Determine the recommended route based on assessment"""
    score = 0
    if assessment.control_perception <= 3:
        score += 2
    if assessment.motivation_level >= 7:
        score += 1
    if len(assessment.perceived_consequences) >= 3:
        score += 2
    if assessment.wants_orientation:
        score += 1
    
    if score >= 4:
        return "accompanied_step"
    elif score >= 2:
        return "identify_patterns"
    else:
        return "explore_calmly"

# ===================== AUTH ROUTES =====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    
    # Variables for entity linking
    entity_id = None
    entity_name = None
    final_user_mode = user_data.user_mode
    
    # If entity code is provided, validate it
    if user_data.entity_code:
        entity = await db.entity_codes.find_one({
            "code": user_data.entity_code.upper(),
            "is_active": True
        })
        if not entity:
            raise HTTPException(status_code=400, detail="Código de entidad inválido o expirado")
        
        # Check if entity has reached max users
        if entity.get("current_users", 0) >= entity.get("max_users", 100):
            raise HTTPException(status_code=400, detail="Este código ha alcanzado el límite de usuarios")
        
        # Check expiration if set
        if entity.get("valid_until"):
            from datetime import datetime as dt
            try:
                expiry = dt.fromisoformat(entity["valid_until"])
                if dt.utcnow() > expiry:
                    raise HTTPException(status_code=400, detail="Este código de entidad ha expirado")
            except:
                pass
        
        # Link user to entity
        entity_id = entity["id"]
        entity_name = entity["name"]
        final_user_mode = "entity"  # Force entity mode when using a code
        
        # Increment user count for the entity
        await db.entity_codes.update_one(
            {"id": entity_id},
            {"$inc": {"current_users": 1}}
        )
    
    user = User(
        email=user_data.email,
        profile_type=user_data.profile_type,
        user_mode=final_user_mode,
        entity_id=entity_id,
        entity_name=entity_name,
        name=user_data.name
    )
    user_dict = user.dict()
    user_dict["password_hash"] = hash_password(user_data.password)
    
    await db.users.insert_one(user_dict)
    
    token = create_access_token({"user_id": user.id})
    return TokenResponse(
        access_token=token,
        user={
            "id": user.id, 
            "email": user.email, 
            "profile_type": user.profile_type, 
            "user_mode": user.user_mode, 
            "entity_name": user.entity_name,
            "name": user.name
        }
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or user.get("password_hash") != hash_password(credentials.password):
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos")
    
    token = create_access_token({"user_id": user["id"]})
    return TokenResponse(
        access_token=token,
        user={"id": user["id"], "email": user["email"], "profile_type": user["profile_type"], "user_mode": user.get("user_mode", "individual"), "name": user.get("name")}
    )

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "email": current_user["email"],
        "profile_type": current_user["profile_type"],
        "user_mode": current_user.get("user_mode", "individual"),
        "name": current_user.get("name"),
        "onboarding_completed": current_user.get("onboarding_completed", False)
    }

@api_router.put("/auth/complete-onboarding")
async def complete_onboarding(current_user: dict = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {"onboarding_completed": True}}
    )
    return {"message": "Onboarding completado"}

# ===================== ASSESSMENT ROUTES =====================

@api_router.post("/assessments", response_model=InitialAssessment)
async def create_assessment(data: InitialAssessmentCreate, current_user: dict = Depends(get_current_user)):
    route = determine_route(data)
    assessment = InitialAssessment(
        user_id=current_user["id"],
        **data.dict(),
        assigned_route=route
    )
    await db.assessments.insert_one(assessment.dict())
    return assessment

@api_router.get("/assessments", response_model=List[InitialAssessment])
async def get_assessments(current_user: dict = Depends(get_current_user)):
    assessments = await db.assessments.find({"user_id": current_user["id"]}).to_list(100)
    return [InitialAssessment(**a) for a in assessments]

@api_router.get("/assessments/latest")
async def get_latest_assessment(current_user: dict = Depends(get_current_user)):
    assessment = await db.assessments.find_one(
        {"user_id": current_user["id"]},
        sort=[("created_at", -1)]
    )
    if not assessment:
        return None
    return InitialAssessment(**assessment)

# ===================== WEEKLY PROGRAM ROUTES =====================

@api_router.post("/weekly-programs", response_model=WeeklyProgram)
async def create_weekly_program(data: WeeklyProgramCreate, current_user: dict = Depends(get_current_user)):
    program = WeeklyProgram(user_id=current_user["id"], **data.dict())
    await db.weekly_programs.insert_one(program.dict())
    return program

@api_router.get("/weekly-programs", response_model=List[WeeklyProgram])
async def get_weekly_programs(current_user: dict = Depends(get_current_user)):
    programs = await db.weekly_programs.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [WeeklyProgram(**p) for p in programs]

@api_router.get("/weekly-programs/current")
async def get_current_weekly_program(current_user: dict = Depends(get_current_user)):
    program = await db.weekly_programs.find_one(
        {"user_id": current_user["id"]},
        sort=[("created_at", -1)]
    )
    if not program:
        return None
    return WeeklyProgram(**program)

@api_router.delete("/weekly-programs/{program_id}")
async def delete_weekly_program(program_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.weekly_programs.delete_one({"id": program_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Programa no encontrado")
    return {"message": "Programa eliminado"}

# Modelo para actualizar estado de objetivos
class ObjectiveStatusUpdate(BaseModel):
    objective_type: str  # personal, family, couple, social, work, leisure
    completed: bool

@api_router.patch("/weekly-programs/{program_id}/objective")
async def update_objective_status(program_id: str, update: ObjectiveStatusUpdate, current_user: dict = Depends(get_current_user)):
    """Actualiza el estado de cumplimiento de un objetivo específico"""
    field_map = {
        "personal": "personal_completed",
        "family": "family_completed",
        "couple": "couple_completed",
        "social": "social_completed",
        "work": "work_completed",
        "leisure": "leisure_completed"
    }
    
    if update.objective_type not in field_map:
        raise HTTPException(status_code=400, detail="Tipo de objetivo inválido")
    
    field_name = field_map[update.objective_type]
    result = await db.weekly_programs.update_one(
        {"id": program_id, "user_id": current_user["id"]},
        {"$set": {field_name: update.completed}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Programa no encontrado")
    
    return {"message": "Estado actualizado", "field": field_name, "value": update.completed}

# ===================== FEELINGS JOURNAL ROUTES =====================

@api_router.post("/feelings", response_model=FeelingsEntry)
async def create_feelings_entry(data: FeelingsEntryCreate, current_user: dict = Depends(get_current_user)):
    entry = FeelingsEntry(user_id=current_user["id"], **data.dict())
    await db.feelings.insert_one(entry.dict())
    return entry

@api_router.get("/feelings", response_model=List[FeelingsEntry])
async def get_feelings_entries(current_user: dict = Depends(get_current_user)):
    entries = await db.feelings.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [FeelingsEntry(**e) for e in entries]

@api_router.delete("/feelings/{entry_id}")
async def delete_feelings_entry(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.feelings.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    return {"message": "Entrada eliminada"}

# ===================== RISK & PROTECTION ROUTES =====================

@api_router.post("/risk-protection", response_model=RiskProtection)
async def create_risk_protection(data: RiskProtectionCreate, current_user: dict = Depends(get_current_user)):
    entry = RiskProtection(user_id=current_user["id"], **data.dict())
    await db.risk_protection.insert_one(entry.dict())
    return entry

@api_router.get("/risk-protection", response_model=List[RiskProtection])
async def get_risk_protections(current_user: dict = Depends(get_current_user)):
    entries = await db.risk_protection.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [RiskProtection(**e) for e in entries]

@api_router.delete("/risk-protection/{entry_id}")
async def delete_risk_protection(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.risk_protection.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    return {"message": "Entrada eliminada"}

# ===================== IRRELEVANT DECISIONS ROUTES =====================

@api_router.post("/irrelevant-decisions", response_model=IrrelevantDecision)
async def create_irrelevant_decision(data: IrrelevantDecisionCreate, current_user: dict = Depends(get_current_user)):
    entry = IrrelevantDecision(user_id=current_user["id"], **data.dict())
    await db.irrelevant_decisions.insert_one(entry.dict())
    return entry

@api_router.get("/irrelevant-decisions", response_model=List[IrrelevantDecision])
async def get_irrelevant_decisions(current_user: dict = Depends(get_current_user)):
    entries = await db.irrelevant_decisions.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [IrrelevantDecision(**e) for e in entries]

@api_router.delete("/irrelevant-decisions/{entry_id}")
async def delete_irrelevant_decision(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.irrelevant_decisions.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    return {"message": "Entrada eliminada"}

# ===================== NEGATIVE CONSEQUENCES ROUTES =====================

@api_router.post("/negative-consequences", response_model=NegativeConsequence)
async def create_negative_consequence(data: NegativeConsequenceCreate, current_user: dict = Depends(get_current_user)):
    entry = NegativeConsequence(user_id=current_user["id"], **data.dict())
    await db.negative_consequences.insert_one(entry.dict())
    return entry

@api_router.get("/negative-consequences", response_model=List[NegativeConsequence])
async def get_negative_consequences(current_user: dict = Depends(get_current_user)):
    entries = await db.negative_consequences.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [NegativeConsequence(**e) for e in entries]

@api_router.delete("/negative-consequences/{entry_id}")
async def delete_negative_consequence(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.negative_consequences.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    return {"message": "Entrada eliminada"}

# ===================== THOUGHT RECONSTRUCTION ROUTES =====================

@api_router.post("/thought-reconstructions", response_model=ThoughtReconstruction)
async def create_thought_reconstruction(data: ThoughtReconstructionCreate, current_user: dict = Depends(get_current_user)):
    entry = ThoughtReconstruction(user_id=current_user["id"], **data.dict())
    await db.thought_reconstructions.insert_one(entry.dict())
    return entry

@api_router.get("/thought-reconstructions", response_model=List[ThoughtReconstruction])
async def get_thought_reconstructions(current_user: dict = Depends(get_current_user)):
    entries = await db.thought_reconstructions.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [ThoughtReconstruction(**e) for e in entries]

@api_router.delete("/thought-reconstructions/{entry_id}")
async def delete_thought_reconstruction(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.thought_reconstructions.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    return {"message": "Entrada eliminada"}

# ===================== FAMILY RECORDS ROUTES =====================

@api_router.post("/family-records", response_model=FamilyRecord)
async def create_family_record(data: FamilyRecordCreate, current_user: dict = Depends(get_current_user)):
    entry = FamilyRecord(user_id=current_user["id"], **data.dict())
    await db.family_records.insert_one(entry.dict())
    return entry

@api_router.get("/family-records", response_model=List[FamilyRecord])
async def get_family_records(current_user: dict = Depends(get_current_user)):
    entries = await db.family_records.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [FamilyRecord(**e) for e in entries]

@api_router.delete("/family-records/{entry_id}")
async def delete_family_record(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.family_records.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    return {"message": "Entrada eliminada"}

# ===================== TRUSTED PEOPLE ROUTES =====================

@api_router.post("/trusted-people", response_model=TrustedPerson)
async def create_trusted_person(data: TrustedPersonCreate, current_user: dict = Depends(get_current_user)):
    # Check if user already has 3 trusted people
    count = await db.trusted_people.count_documents({"user_id": current_user["id"]})
    if count >= 3:
        raise HTTPException(status_code=400, detail="Ya has registrado 3 personas de confianza")
    
    entry = TrustedPerson(user_id=current_user["id"], **data.dict())
    await db.trusted_people.insert_one(entry.dict())
    
    # Update user progress
    await update_user_progress(current_user["id"])
    
    return entry

@api_router.get("/trusted-people", response_model=List[TrustedPerson])
async def get_trusted_people(current_user: dict = Depends(get_current_user)):
    entries = await db.trusted_people.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(10)
    return [TrustedPerson(**e) for e in entries]

@api_router.delete("/trusted-people/{entry_id}")
async def delete_trusted_person(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.trusted_people.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrada no encontrada")
    await update_user_progress(current_user["id"])
    return {"message": "Entrada eliminada"}

# ===================== FUTURE GOALS ROUTES =====================

@api_router.post("/future-goals", response_model=FutureGoal)
async def create_future_goal(data: FutureGoalCreate, current_user: dict = Depends(get_current_user)):
    entry = FutureGoal(user_id=current_user["id"], **data.dict())
    await db.future_goals.insert_one(entry.dict())
    return entry

@api_router.get("/future-goals", response_model=List[FutureGoal])
async def get_future_goals(current_user: dict = Depends(get_current_user)):
    entries = await db.future_goals.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [FutureGoal(**e) for e in entries]

@api_router.put("/future-goals/{goal_id}/achieve")
async def toggle_goal_achieved(goal_id: str, current_user: dict = Depends(get_current_user)):
    goal = await db.future_goals.find_one({"id": goal_id, "user_id": current_user["id"]})
    if not goal:
        raise HTTPException(status_code=404, detail="Meta no encontrada")
    
    new_status = not goal.get("achieved", False)
    await db.future_goals.update_one(
        {"id": goal_id},
        {"$set": {"achieved": new_status}}
    )
    return {"achieved": new_status}

@api_router.delete("/future-goals/{goal_id}")
async def delete_future_goal(goal_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.future_goals.delete_one({"id": goal_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Meta no encontrada")
    return {"message": "Meta eliminada"}

# ===================== USER PROGRESS ROUTES =====================

async def update_user_progress(user_id: str):
    """Update user progress based on their activities"""
    trusted_count = await db.trusted_people.count_documents({"user_id": user_id})
    risk_count = await db.risk_protection.count_documents({"user_id": user_id})
    programs_count = await db.weekly_programs.count_documents({"user_id": user_id})
    feelings_count = await db.feelings.count_documents({"user_id": user_id})
    
    # Determine current phase
    current_phase = 1
    if feelings_count >= 1:
        current_phase = 5
    elif programs_count >= 1:
        current_phase = 4
    elif risk_count >= 1:
        current_phase = 3
    elif trusted_count >= 3:
        current_phase = 2
    
    progress = {
        "user_id": user_id,
        "trusted_people_count": trusted_count,
        "phase_1_completed": trusted_count >= 3,
        "phase_2_completed": risk_count >= 1,
        "phase_3_completed": programs_count >= 1,
        "phase_4_completed": feelings_count >= 1,
        "phase_5_unlocked": trusted_count >= 3 and risk_count >= 1 and programs_count >= 1,
        "current_phase": current_phase,
    }
    
    await db.user_progress.update_one(
        {"user_id": user_id},
        {"$set": progress},
        upsert=True
    )
    return progress

@api_router.get("/progress")
async def get_user_progress(current_user: dict = Depends(get_current_user)):
    progress = await db.user_progress.find_one({"user_id": current_user["id"]})
    if not progress:
        progress = await update_user_progress(current_user["id"])
    # Remove MongoDB _id field
    if progress and "_id" in progress:
        del progress["_id"]
    return progress

@api_router.post("/progress/refresh")
async def refresh_user_progress(current_user: dict = Depends(get_current_user)):
    progress = await update_user_progress(current_user["id"])
    # Remove MongoDB _id field
    if progress and "_id" in progress:
        del progress["_id"]
    return progress

# ===================== MOTIVATIONAL CONTENT =====================

MOTIVATIONAL_STORIES = [
    {
        "id": "1",
        "title": "El bambú japonés",
        "category": "superacion",
        "content": """Durante los primeros siete años, el bambú japonés apenas crece. Un agricultor paciente riega y cuida la tierra día tras día, sin ver resultados visibles.

Cualquiera pensaría que nada está pasando. Pero bajo tierra, el bambú está desarrollando un complejo sistema de raíces que le permitirá sostenerse.

Al séptimo año, en apenas seis semanas, el bambú crece más de 30 metros.

¿Cuánto tardó en crecer? ¿Seis semanas o siete años?

La respuesta es siete años, porque sin ese tiempo de preparación invisible, el crecimiento rápido no habría sido posible.

Tu proceso es similar. Aunque no veas cambios inmediatos, cada día que trabajas en ti mismo, estás construyendo raíces fuertes para el futuro.""",
        "reflection": "¿Qué raíces estás construyendo hoy que te sostendrán mañana?"
    },
    {
        "id": "2", 
        "title": "Las piedras grandes primero",
        "category": "equilibrio",
        "content": """Un profesor entró a clase con un frasco grande y vacío. Lo llenó de piedras grandes y preguntó: "¿Está lleno?"

Los estudiantes dijeron que sí.

Entonces sacó piedras pequeñas y las vertió. Se colaron entre las grandes. "¿Ahora está lleno?"

Los estudiantes, dudando, dijeron que sí.

El profesor añadió arena, que llenó los espacios restantes. "¿Y ahora?"

Finalmente, vertió agua.

"Este frasco representa tu vida", explicó. "Las piedras grandes son lo importante: tu salud, tus relaciones, tu bienestar. Las piedras pequeñas son las cosas que te gustan. La arena son las pequeñas cosas cotidianas."

"Si llenas primero el frasco con arena, no habrá espacio para las piedras grandes. Lo mismo pasa con la vida: si gastas toda tu energía en lo pequeño, no tendrás espacio para lo importante."

"¿Cuáles son tus piedras grandes?".""",
        "reflection": "¿Estás dedicando tiempo a lo que realmente importa?"
    },
    {
        "id": "3",
        "title": "El elefante encadenado",
        "category": "creencias",
        "content": """Un niño preguntó a su padre por qué el elefante del circo no escapaba si solo estaba atado con una pequeña cadena.

El padre le explicó: "Cuando era pequeño, lo ataron con esa misma cadena. Entonces intentó liberarse muchas veces, pero no tenía fuerza suficiente. Con el tiempo, dejó de intentarlo."

"Ahora es adulto y tiene fuerza de sobra para romper la cadena. Pero no lo intenta porque está convencido de que no puede."

Muchas veces somos como ese elefante. Llevamos creencias del pasado que ya no nos definen. Cosas que no pudimos hacer antes, quizás ahora sí podemos.

El primer paso es darse cuenta de que la cadena ya no tiene el poder que creemos que tiene.""",
        "reflection": "¿Qué cadenas del pasado sigues arrastrando que ya podrías soltar?"
    },
    {
        "id": "4",
        "title": "Kintsugi: El arte de las cicatrices",
        "category": "aceptacion",
        "content": """En Japón existe un arte llamado Kintsugi que consiste en reparar objetos de cerámica rotos usando oro.

En lugar de esconder las roturas, las resalta con un material precioso. El objeto reparado no solo vuelve a ser útil, sino que se convierte en algo único y más valioso.

La filosofía detrás es que las roturas y reparaciones forman parte de la historia del objeto, no algo que esconder.

Las cicatrices no nos hacen menos valiosos. Son prueba de que hemos atravesado dificultades y seguimos aquí. Son parte de nuestra historia.

No se trata de olvidar lo que pasó, sino de integrar esas experiencias en quienes somos ahora.""",
        "reflection": "¿Cómo puedes ver tus cicatrices como parte de tu historia, no como algo que te define?"
    },
    {
        "id": "5",
        "title": "El vaso de agua",
        "category": "soltar",
        "content": """Una psicóloga levantó un vaso de agua y preguntó: "¿Cuánto pesa este vaso?"

Los asistentes dieron diferentes respuestas: 100 gramos, 200 gramos...

"El peso absoluto no importa", dijo ella. "Lo que importa es cuánto tiempo lo sostengo."

"Si lo sostengo un minuto, no hay problema. Si lo sostengo una hora, me dolerá el brazo. Si lo sostengo un día entero, el brazo se me paralizará."

"El peso no cambia, pero cuanto más tiempo lo cargo, más pesado se vuelve."

"Lo mismo pasa con las preocupaciones. Pensarlas un rato está bien. Pero si las cargamos constantemente, nos paralizan."

"A veces hay que soltar el vaso. Ponerlo en la mesa. Descansar. Puedes volver a cogerlo después si quieres, pero no tienes que cargarlo todo el tiempo.""",
        "reflection": "¿Qué vaso necesitas soltar, aunque sea temporalmente?"
    }
]

@api_router.get("/motivational-stories")
async def get_motivational_stories():
    return MOTIVATIONAL_STORIES

@api_router.get("/motivational-stories/{story_id}")
async def get_motivational_story(story_id: str):
    story = next((s for s in MOTIVATIONAL_STORIES if s["id"] == story_id), None)
    if not story:
        raise HTTPException(status_code=404, detail="Historia no encontrada")
    return story

# ===================== STATS ROUTES =====================

@api_router.get("/stats")
async def get_user_stats(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    
    feelings_count = await db.feelings.count_documents({"user_id": user_id})
    programs_count = await db.weekly_programs.count_documents({"user_id": user_id})
    risk_count = await db.risk_protection.count_documents({"user_id": user_id})
    decisions_count = await db.irrelevant_decisions.count_documents({"user_id": user_id})
    consequences_count = await db.negative_consequences.count_documents({"user_id": user_id})
    
    # Calculate consumption-free days from feelings entries
    recent_feelings = await db.feelings.find(
        {"user_id": user_id, "had_consumption": False}
    ).sort("created_at", -1).to_list(30)
    
    return {
        "feelings_entries": feelings_count,
        "weekly_programs": programs_count,
        "risk_protections": risk_count,
        "irrelevant_decisions": decisions_count,
        "negative_consequences": consequences_count,
        "recent_consumption_free": len(recent_feelings)
    }

# ===================== SELF CHECK ROUTES =====================

@api_router.post("/self-checks", response_model=SelfCheck)
async def create_self_check(data: SelfCheckCreate, current_user: dict = Depends(get_current_user)):
    entry = SelfCheck(
        user_id=current_user["id"],
        answers=[a.dict() for a in data.answers],
        yes_count=data.yes_count,
        interpretation_level=data.interpretation_level
    )
    await db.self_checks.insert_one(entry.dict())
    return entry

@api_router.get("/self-checks", response_model=List[SelfCheck])
async def get_self_checks(current_user: dict = Depends(get_current_user)):
    entries = await db.self_checks.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(10)
    return [SelfCheck(**e) for e in entries]

@api_router.get("/self-checks/latest")
async def get_latest_self_check(current_user: dict = Depends(get_current_user)):
    entry = await db.self_checks.find_one(
        {"user_id": current_user["id"]},
        sort=[("created_at", -1)]
    )
    if not entry:
        return None
    return SelfCheck(**entry)

# ===================== CRAVINGS ROUTES =====================

@api_router.post("/cravings", response_model=Craving)
async def create_craving(data: CravingCreate, current_user: dict = Depends(get_current_user)):
    entry = Craving(user_id=current_user["id"], **data.dict())
    await db.cravings.insert_one(entry.dict())
    return entry

@api_router.get("/cravings", response_model=List[Craving])
async def get_cravings(current_user: dict = Depends(get_current_user)):
    entries = await db.cravings.find({"user_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [Craving(**e) for e in entries]

@api_router.delete("/cravings/{entry_id}")
async def delete_craving(entry_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.cravings.delete_one({"id": entry_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Registro no encontrado")
    return {"message": "Registro eliminado"}

# ===================== ENTITY CODES MANAGEMENT =====================
# These endpoints are for admin use to create/manage entity access codes
# In production, you should add proper admin authentication

ADMIN_SECRET = "DCC_ADMIN_2025"  # Simple admin password - change this!

@api_router.post("/admin/entity-codes")
async def create_entity_code(data: EntityCodeCreate, admin_key: str = None):
    """Create a new entity access code (Admin only)"""
    if admin_key != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    # Check if code already exists
    existing = await db.entity_codes.find_one({"code": data.code.upper()})
    if existing:
        raise HTTPException(status_code=400, detail="Este código ya existe")
    
    entity = EntityCode(
        name=data.name,
        code=data.code.upper(),
        max_users=data.max_users,
        valid_until=data.valid_until,
        contact_email=data.contact_email,
        notes=data.notes
    )
    await db.entity_codes.insert_one(entity.dict())
    
    return {
        "message": f"Código creado exitosamente",
        "entity": {
            "id": entity.id,
            "name": entity.name,
            "code": entity.code,
            "max_users": entity.max_users,
            "valid_until": entity.valid_until
        }
    }

@api_router.get("/admin/entity-codes")
async def list_entity_codes(admin_key: str = None):
    """List all entity codes (Admin only)"""
    if admin_key != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    entities = await db.entity_codes.find().sort("created_at", -1).to_list(100)
    return [
        {
            "id": e["id"],
            "name": e["name"],
            "code": e["code"],
            "max_users": e.get("max_users", 100),
            "current_users": e.get("current_users", 0),
            "valid_until": e.get("valid_until"),
            "contact_email": e.get("contact_email"),
            "is_active": e.get("is_active", True),
            "created_at": e.get("created_at")
        }
        for e in entities
    ]

@api_router.get("/admin/entity-codes/{entity_id}/users")
async def get_entity_users(entity_id: str, admin_key: str = None):
    """Get all users linked to an entity (Admin only)"""
    if admin_key != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    users = await db.users.find({"entity_id": entity_id}).to_list(500)
    return [
        {
            "id": u["id"],
            "email": u["email"],
            "name": u.get("name"),
            "created_at": u.get("created_at")
        }
        for u in users
    ]

@api_router.put("/admin/entity-codes/{entity_id}")
async def update_entity_code(entity_id: str, admin_key: str = None, is_active: bool = None, max_users: int = None):
    """Update an entity code (Admin only)"""
    if admin_key != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    update_data = {}
    if is_active is not None:
        update_data["is_active"] = is_active
    if max_users is not None:
        update_data["max_users"] = max_users
    
    if update_data:
        await db.entity_codes.update_one({"id": entity_id}, {"$set": update_data})
    
    return {"message": "Entidad actualizada"}

@api_router.get("/entity-codes/validate")
async def validate_entity_code(code: str):
    """Validate an entity code without registering (Public endpoint)"""
    entity = await db.entity_codes.find_one({
        "code": code.upper(),
        "is_active": True
    })
    if not entity:
        return {"valid": False, "message": "Código inválido"}
    
    if entity.get("current_users", 0) >= entity.get("max_users", 100):
        return {"valid": False, "message": "Código al límite de usuarios"}
    
    return {
        "valid": True,
        "entity_name": entity["name"],
        "message": f"Código válido para {entity['name']}"
    }

# ===================== SUGGESTIONS =====================

class SuggestionCreate(BaseModel):
    type: str  # "feature", "improvement", "bug", "content", "other"
    message: str
    contact_email: Optional[str] = None
    user_id: Optional[str] = None
    user_mode: Optional[str] = None

@api_router.post("/suggestions")
async def create_suggestion(data: SuggestionCreate):
    """Receive suggestions from users"""
    suggestion = {
        "id": str(uuid.uuid4()),
        "type": data.type,
        "message": data.message,
        "contact_email": data.contact_email,
        "user_id": data.user_id,
        "user_mode": data.user_mode,
        "created_at": datetime.utcnow(),
        "status": "new"
    }
    await db.suggestions.insert_one(suggestion)
    return {"message": "Sugerencia recibida", "id": suggestion["id"]}

@api_router.get("/admin/suggestions")
async def get_suggestions(admin_key: str = None):
    """Get all suggestions (Admin only)"""
    if admin_key != ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    suggestions = await db.suggestions.find().sort("created_at", -1).to_list(100)
    return [
        {
            "id": s["id"],
            "type": s["type"],
            "message": s["message"],
            "contact_email": s.get("contact_email"),
            "user_mode": s.get("user_mode"),
            "status": s.get("status", "new"),
            "created_at": s.get("created_at")
        }
        for s in suggestions
    ]

# ===================== HEALTH CHECK =====================

@api_router.get("/")
async def root():
    return {"message": "Del Consumo a la Conciencia API", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
