"""Moteur IA du Studio ResoniX.

Lance l'API locale d'ACE-Step 1.5 (licence MIT) et lui ajoute deux choses :
  1. l'autorisation, pour la page du studio uniquement, de dialoguer avec elle ;
  2. l'acces au mode « flow-edit » d'ACE-Step : changer les mots chantes en
     partant du morceau d'origine (melodie et voix conservees au mieux).
Le serveur n'ecoute que sur 127.0.0.1 : rien n'est accessible du reseau.
A lancer depuis le dossier d'ACE-Step.
"""
import json
import os
import sys

VERSION = "1"
PORT = int(os.environ.get("STUDIO_PORT", "8001"))
ORIGINES = {"https://groynounet.github.io"}
ORIGINES |= {o for o in os.environ.get("STUDIO_ORIGINES", "").split(",") if o}

os.environ.setdefault("ACESTEP_CONFIG_PATH", "acestep-v15-turbo")
os.environ.setdefault("ACESTEP_INIT_LLM", "false")          # inutile ici, libere la carte graphique
os.environ.setdefault("ACESTEP_ON_DEMAND_MODEL_LOAD", "true")  # modele « base » charge pour les instruments
os.environ.setdefault("ACESTEP_QUEUE_WORKERS", "1")
os.environ.setdefault("ACESTEP_API_WORKERS", "1")
sys.path.insert(0, os.getcwd())

import acestep.api.job_generation_setup as montage  # noqa: E402

_Params = montage.GenerationParams
_MARQUE = "STUDIO:"
_AUTORISES = {
    "flow_edit_morph", "flow_edit_source_caption", "flow_edit_source_lyrics",
    "flow_edit_n_min", "flow_edit_n_max", "flow_edit_n_avg",
    "repaint_mode", "repaint_strength", "repaint_wav_crossfade_sec",
}


def _params(*args, **kw):
    """Deplie les reglages du studio, transmis dans global_caption."""
    brut = kw.get("global_caption") or ""
    if brut.startswith(_MARQUE):
        kw["global_caption"] = ""
        kw.update({k: v for k, v in json.loads(brut[len(_MARQUE):]).items() if k in _AUTORISES})
    return _Params(*args, **kw)


montage.GenerationParams = _params

from acestep.api_server import app  # noqa: E402


class AccesStudio:
    """En-tetes CORS reserves a la page du studio."""

    def __init__(self, suivant):
        self.suivant = suivant

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.suivant(scope, receive, send)
        origine = dict(scope["headers"]).get(b"origin", b"").decode("latin-1")
        if origine not in ORIGINES:
            return await self.suivant(scope, receive, send)
        entetes = [
            (b"access-control-allow-origin", origine.encode()),
            (b"access-control-allow-methods", b"GET, POST, OPTIONS"),
            (b"access-control-allow-headers", b"content-type"),
            (b"access-control-allow-private-network", b"true"),
            (b"cross-origin-resource-policy", b"cross-origin"),
            (b"vary", b"origin"),
        ]
        if scope["method"] == "OPTIONS":
            await send({"type": "http.response.start", "status": 204, "headers": entetes})
            return await send({"type": "http.response.body", "body": b""})

        async def envoyer(message):
            if message["type"] == "http.response.start":
                gardes = [h for h in message["headers"] if not h[0].lower().startswith(b"access-control-")]
                message = {**message, "headers": gardes + entetes}
            await send(message)

        await self.suivant(scope, receive, envoyer)


@app.get("/studio")
def studio():
    """Permet a la page de verifier que le bon moteur tourne."""
    return {
        "moteur": "studio-resonix",
        "version": VERSION,
        "pret": bool(getattr(app.state, "_initialized", False)),
        "erreur": getattr(app.state, "_init_error", None),
    }


if __name__ == "__main__":
    import uvicorn

    print("\n  Moteur IA du Studio ResoniX : laisse cette fenetre ouverte pendant que tu travailles.\n")
    uvicorn.run(AccesStudio(app), host="127.0.0.1", port=PORT, workers=1, log_level="warning")
