import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression

def run_analysis(engine):
    try:
        # Lecture de la base de données
        df = pd.read_sql("SELECT * FROM statistiques_etudiants", engine)
        
        if df.empty:
            return {"status": "empty"}

        # 1. Statistiques descriptives de base
        avg_perf = round(df['performance'].mean(), 2)
        avg_travail = round(df['travail'].mean(), 2)
        avg_dist = round(df['distraction'].mean(), 2)

        # 2. CALCUL DU COEFFICIENT DE CORRÉLATION (r) - Distraction vs Performance
        corr_dist_perf = 0
        if len(df) >= 2:
            corr_dist_perf = round(df['distraction'].corr(df['performance']), 2)

        # 3. Métriques de dispersion
        stats_desc = {
            "performance": {"mean": avg_perf, "var": 0, "std": 0},
            "travail": {"mean": avg_travail, "var": 0, "std": 0},
            "distraction": {"mean": avg_dist, "var": 0, "std": 0}
        }
        
        if len(df) >= 2:
            metrics = df[['travail', 'distraction', 'performance']].agg(['var', 'std']).fillna(0).round(2)
            for col in stats_desc:
                stats_desc[col]["var"] = metrics.loc['var', col]
                stats_desc[col]["std"] = metrics.loc['std', col]

        # 4. Régression Linéaire (Relation Travail -> Performance)
        reg_data = {"a": 0, "b": 0, "points": []}
        if len(df) >= 2:
            try:
                X = df[['travail']]
                y = df['performance']
                model = LinearRegression().fit(X, y)
                reg_data["a"] = round(float(model.coef_[0]), 2)
                reg_data["b"] = round(float(model.intercept_), 2)
                
                x_min, x_max = df['travail'].min(), df['travail'].max()
                reg_data["points"] = [
                    {"x": float(x_min), "y": round(reg_data["a"]*x_min + reg_data["b"], 2)},
                    {"x": float(x_max), "y": round(reg_data["a"]*x_max + reg_data["b"], 2)}
                ]
            except: pass

        # 5. GÉNÉRATION DES CONSEILS DYNAMIQUES
        insights = []
        if corr_dist_perf < -0.5:
            insights.append(f"⚠️ Alerte Distraction : Corrélation forte ({corr_dist_perf}). Les distractions impactent lourdement vos notes.")
        elif corr_dist_perf > 0.2:
            insights.append(f"ℹ️ Corrélation ({corr_dist_perf}) : Vos pauses semblent bénéfiques à votre concentration.")
        
        if avg_perf < 50:
            insights.append("📉 Performance : Moyenne sous le seuil critique. Révisez vos bases.")

        return {
            "status": "ready",
            "stats": {"moyenne": avg_perf, "count": len(df), "corr_dist": corr_dist_perf},
            "stats_desc": stats_desc,
            "covariance": {"travail_perf": round(df['travail'].cov(df['performance']), 2) if len(df)>=2 else 0},
            "regression": reg_data,
            "insights": insights,
            "raw": {
                "labels": [f"ID {i}" for i in df['id']], "travail": df['travail'].tolist(),
                "performance": df['performance'].tolist(), "distraction": df['distraction'].tolist()
            }
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}