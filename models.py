from sqlalchemy import Column, Integer, String, Float
from database import Base

class Entry(Base):
    __tablename__ = "statistiques_etudiants"
    __table_args__ = {'extend_existing': True}
    
    id = Column(Integer, primary_key=True, index=True)
    proprietaire = Column(String)
    age = Column(Integer)
    sexe = Column(String)
    travail = Column(Float)
    distraction = Column(Float)
    performance = Column(Float)