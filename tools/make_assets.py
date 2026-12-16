#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (1000x620) com PIL.

Cena: a sala de leitura âmbar real da UI — cartão de texto de vidro
com trechos sublinhados (fato âmbar, opinião coral, fonte dourada),
números grandes do índice crítico e pílulas de navegação. Números
lidos da demo de verdade (bin/ara125 demo --json). No GIF, o cursor
de leitura avança trecho a trecho e o selo de classificação muda.
"""
import json
import os
import subprocess

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
L, A = 1000, 620
FUNDO = (23, 16, 8)
VIDRO = (42, 29, 14)
BORDA = (255, 176, 32)
CREME = (255, 233, 196)
SUAVE = (201, 168, 106)
FATO = (255, 176, 32)
OPINIAO = (255, 122, 89)
FONTE = (255, 217, 122)
CORES = {"fato": FATO, "opiniao": OPINIAO, "fonte": FONTE}
ROTULOS = {"fato": "FATO", "opiniao": "OPINIÃO", "fonte": "FONTE"}


def fonte(tamanho, negrito=False, serifada=False):
    if serifada:
        nomes = ["DejaVuSerif-Bold.ttf" if negrito else "DejaVuSerif.ttf"]
    else:
        nomes = ["DejaVuSans-Bold.ttf" if negrito else "DejaVuSans.ttf",
                 "DejaVuSansMono-Bold.ttf" if negrito else "DejaVuSansMono.ttf"]
    for nome in nomes:
        for pasta in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/"):
            caminho = pasta + nome
            if os.path.exists(caminho):
                return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def dados_demo():
    saida = subprocess.run(
        [os.path.join(RAIZ, "bin", "ara125"), "demo", "--json"],
        capture_output=True, text=True, check=True)
    return json.loads(saida.stdout)["analise"]


def quebrar(dr, texto, fnt, largura):
    linhas, atual = [], ""
    for palavra in texto.split():
        teste = (atual + " " + palavra).strip()
        if dr.textlength(teste, font=fnt) <= largura:
            atual = teste
        else:
            linhas.append(atual)
            atual = palavra
    if atual:
        linhas.append(atual)
    return linhas


def cena(analise, destaque):
    img = Image.new("RGB", (L, A), FUNDO)
    dr = ImageDraw.Draw(img, "RGBA")
    for i in range(60):  # brilho âmbar no canto, como o gradiente da UI
        dr.ellipse([760 - i * 6, -260 + i * 3, 1240 - i * 6, 220 - i * 3],
                   fill=(90, 52, 16, 6))
    dr.text((36, 28), "125 · Leitura Crítica", font=fonte(34, True, True), fill=CREME)
    dr.text((36, 72), "Sublinhe o fato, cerque a opinião, cobre a fonte.",
            font=fonte(17, serifada=True), fill=SUAVE)
    for i, pilula in enumerate(["Texto", "Treino", "Alertas", "Perguntas"]):
        x = 600 + i * 98
        dr.rounded_rectangle([x, 34, x + 88, 66], 16, fill=(255, 255, 255, 18),
                             outline=(255, 176, 32, 120), width=1)
        dr.text((x + 44, 50), pilula, font=fonte(14), fill=CREME, anchor="mm")
    # cartão-herói de texto
    dr.rounded_rectangle([36, 116, 640, 560], 22, fill=VIDRO + (235,),
                         outline=(255, 176, 32, 90), width=2)
    dr.text((62, 138), "CARTÃO DE TEXTO · CLIQUE NUMA AFIRMAÇÃO",
            font=fonte(14, True), fill=(255, 207, 122))
    dr.text((62, 166), "Biblioteca do bairro dobra o horário",
            font=fonte(23, True, True), fill=CREME)
    y = 212
    fnt = fonte(17, serifada=True)
    for trecho in analise["trechos"][:6]:
        cor = CORES[trecho["tipo"]]
        ativo = trecho["indice"] == destaque
        if ativo:
            dr.rounded_rectangle([56, y - 5, 620, y + 52], 10,
                                 fill=(255, 176, 32, 46), outline=BORDA, width=1)
        for linha in quebrar(dr, trecho["texto"], fnt, 520)[:2]:
            dr.text((66, y), linha, font=fnt, fill=CREME)
            largura = dr.textlength(linha, font=fnt)
            dr.line([(66, y + 23), (66 + largura, y + 23)], fill=cor, width=3)
            y += 27
        y += 12
        if y > 520:
            break
    # coluna de números
    dr.rounded_rectangle([664, 116, 964, 330], 22, fill=VIDRO + (235,),
                         outline=(255, 176, 32, 90), width=2)
    dr.text((690, 136), "ÍNDICE CRÍTICO", font=fonte(14, True), fill=(255, 207, 122))
    dr.text((690, 160), str(analise["indiceCritico"]), font=fonte(86, True), fill=FATO)
    dr.text((838, 214), "/100", font=fonte(26, True), fill=SUAVE)
    cont = analise["contagens"]
    for i, (chave, rotulo) in enumerate(
            [("fato", "fatos"), ("opiniao", "opiniões"), ("fonte", "fontes")]):
        x = 690 + i * 92
        dr.text((x, 262), str(cont[chave]), font=fonte(40, True), fill=CORES[chave])
        dr.text((x, 308), rotulo, font=fonte(14), fill=SUAVE)
    # selo do trecho em destaque (anima no GIF)
    trecho = next(t for t in analise["trechos"] if t["indice"] == destaque)
    cor = CORES[trecho["tipo"]]
    dr.rounded_rectangle([664, 354, 964, 470], 22, fill=(0, 0, 0, 120),
                         outline=cor + (200,), width=2)
    dr.text((690, 374), f"TRECHO {destaque} É", font=fonte(14, True), fill=SUAVE)
    dr.text((690, 396), ROTULOS[trecho["tipo"]], font=fonte(44, True), fill=cor)
    dr.text((690, 446), trecho["sinais"][0][:44], font=fonte(14), fill=CREME)
    dr.text((664, 500), f"{len(analise['alertas'])} alertas de leitura",
            font=fonte(15), fill=SUAVE)
    dr.text((664, 524), "fontes: " + ", ".join(analise["fontesCitadas"])[:34],
            font=fonte(15), fill=SUAVE)
    dr.text((36, 582), "local e privado · 127.0.0.1:1250 · heurística de leitura, não checagem de fatos",
            font=fonte(14), fill=SUAVE)
    return img


def main():
    analise = dados_demo()
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(analise, 2).save(os.path.join(RAIZ, "assets", "print.png"))
    ordem = [t["indice"] for t in analise["trechos"][:6]]
    quadros = [cena(analise, ordem[i % len(ordem)]) for i in range(12)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=420, loop=0)
    print("print.png e demo.gif gerados (1000x620, 12 quadros)")


if __name__ == "__main__":
    main()
