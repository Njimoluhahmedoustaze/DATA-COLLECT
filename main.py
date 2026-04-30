from fastapi import FastAPI, Request, Depends, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from database import engine, get_db
import models, schemas, analysis

# Création sécurisée des tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="DataCollect UY1")
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

@app.get("/")
async def home(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")

@app.post("/api/donnees")
async def save_data(data: schemas.EntryCreate, db: Session = Depends(get_db)):
    try:
        # Ajout manuel d'un propriétaire par défaut pour la démo
        new_entry = models.Entry(**data.model_dump(), proprietaire="Étudiant")
        db.add(new_entry)
        db.commit()
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/stats")
async def get_stats():
    return analysis.run_analysis(engine)

@app.get("/api/donnees_all")
async def get_all(db: Session = Depends(get_db)):
    return db.query(models.Entry).all()

@app.delete("/api/donnees_delete/{id}")
async def delete_entry(id: int, db: Session = Depends(get_db)):
    db.query(models.Entry).filter(models.Entry.id == id).delete()
    db.commit()
    return {"status": "deleted"}