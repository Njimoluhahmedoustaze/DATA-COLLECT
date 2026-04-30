from pydantic import BaseModel, model_validator

class EntryCreate(BaseModel):
    age: int
    sexe: str
    travail: float
    distraction: float
    performance: float

    @model_validator(mode='after')
    def valider_temps_hebdomadaire(self):
        # Vérification des valeurs négatives
        if self.travail < 0 or self.distraction < 0:
            raise ValueError("Les heures ne peuvent pas être négatives.")
            
        # Vérification de la limite physique (1 semaine = 168h)
        total = self.travail + self.distraction
        if total > 168:
            raise ValueError(f"Total impossible : {total}h. Une semaine ne compte que 168h.")
            
        # Vérification de la performance
        if not (0 <= self.performance <= 100):
            raise ValueError("La performance doit être comprise entre 0 et 100%.")
            
        return self