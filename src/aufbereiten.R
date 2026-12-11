# Teilnahmelisten E3/E4 (2017er), Saison 2026/27 -> public/data/daten.json
# Liste 26.3 (18.8. bis 8.10.) und Liste 26.4 (27.10. bis 22.12.) werden zu einer Saison verbunden.
# Aufruf von der Projektwurzel: Rscript src/aufbereiten.R
suppressPackageStartupMessages({
  library(readr); library(dplyr); library(stringr); library(jsonlite)
})

lesen <- function(datei) {
  r <- read_csv(datei, col_names = FALSE, col_types = cols(.default = col_character()),
                na = character(), show_col_types = FALSE)
  r[] <- lapply(r, \(x) str_trim(coalesce(x, "")))
  r
}

# Datum 27/10, 3.11. -> Date (Saison 2026/27, Start im August 2026)
datum_von <- function(x) {
  tm <- str_match(x, "^(\\d+)[/.](\\d+)")
  as.Date(sprintf("2026-%02d-%02d", as.integer(tm[, 3]), as.integer(tm[, 2])))
}

# Eine Liste einlesen. kopf = Zeile mit den Terminen, spalten = Termin-Spalten,
# spieler/trainer = Zeilen, notiz = Zeile mit Hinweisen, ort = Zeile mit Orten (oder NA)
liste <- function(datei, kopf, spalten, spieler, notiz, trainer, ort = NA) {
  r <- lesen(datei)
  d <- datum_von(as.character(r[kopf, spalten]))
  n <- length(d)
  # "x" = da, "v" = da (in der Gesamt-Zeile der Liste mitgezählt)
  da <- \(z) as.matrix(r[z, spalten]) %in% c("x", "v") |> matrix(nrow = length(z))

  sp <- tibble(vor = r$X2[spieler], nach = r$X3[spieler], gast = FALSE)
  sp$m <- lapply(seq_along(spieler), \(i) da(spieler[i])[1, ])
  sp <- sp[sp$vor != "", ]

  # Trainer: Name in Spalte 1; Zeilen ohne Namen tragen die Namen in den Terminzellen
  tr <- list()
  for (z in trainer) {
    zellen <- as.character(r[z, spalten])
    name <- r$X1[z]
    if (name != "") {
      if (any(zellen != "")) tr[[length(tr) + 1]] <- list(vor = name, m = zellen == "x")
    } else {
      for (nm in setdiff(unique(zellen), c("", "x"))) {
        tr[[length(tr) + 1]] <- list(vor = nm, m = zellen == nm)
      }
    }
  }
  tr <- tibble(vor = sapply(tr, `[[`, "vor"), nach = "", gast = TRUE, m = lapply(tr, `[[`, "m"))

  list(
    termine = tibble(datum = d,
                     ort = if (is.na(ort)) rep("", n) else as.character(r[ort, spalten]),
                     notiz = as.character(r[notiz, spalten])),
    personen = bind_rows(sp, tr),
    gesamt_spieler = as.character(r[spieler[length(spieler)] + 1, spalten])
  )
}

a <- liste("data/raw/teilnahme-26-3.csv", kopf = 2, spalten = 4:19, spieler = 3:35, notiz = 37, trainer = 38:47)
b <- liste("data/raw/teilnahme-26-4.csv", kopf = 3, spalten = 4:22, spieler = 4:36, notiz = 38, trainer = 39:48, ort = 2)

# Plausibilität: Summen der Spieler gegen die Gesamt-Zeilen der Listen
stopifnot(identical(as.integer(colSums(do.call(rbind, a$personen$m[!a$personen$gast]))), as.integer(replace(a$gesamt_spieler, a$gesamt_spieler == "", "0"))))
stopifnot(identical(as.integer(colSums(do.call(rbind, b$personen$m[!b$personen$gast]))), as.integer(replace(b$gesamt_spieler, b$gesamt_spieler == "", "0"))))

na <- nrow(a$termine); nb <- nrow(b$termine)
# Personen verbinden: Spieler über Vor- und Nachname, Trainer über den Vornamen
alle <- bind_rows(
  a$personen |> mutate(liste = "a", m = lapply(m, \(x) c(as.integer(x), rep(0L, nb)))),
  b$personen |> mutate(liste = "b", m = lapply(m, \(x) c(rep(0L, na), as.integer(x))))
) |>
  mutate(schluessel = paste(gast, vor, nach)) |>
  group_by(schluessel, vor, nach, gast) |>
  summarise(m = list(Reduce(`+`, m)), .groups = "drop") |>
  mutate(kurz = if_else(nach == "", vor, paste0(vor, " ", str_sub(nach, 1, 1), ".")))

# Auf Wunsch aus der Auswertung genommen: Jari und Steffen Sabine (Trainer, je nur wenige Einsätze)
alle <- alle |> filter(!(gast & vor %in% c("Jari", "Steffen Sabine")))

# Korrektur laut Auskunft vom 11.12.2026: Am 10.12. waren Johannes, Jan-Mark und Andreas
# als Trainer da, in der Liste fehlt das (Rohdateien bleiben unverändert).
termine <- bind_rows(a$termine, b$termine)
t_1012 <- na + which(b$termine$datum == as.Date("2026-12-10"))
for (nm in c("Johannes", "Jan-Mark", "Andreas")) {
  i <- which(alle$gast & alle$vor == nm)
  alle$m[[i]][t_1012] <- 1L
}
alle$anzahl <- sapply(alle$m, sum)

je_termin <- Reduce(`+`, alle$m)
termine <- termine |>
  mutate(
    id = row_number(),
    status = case_when(je_termin > 0 ~ "gespielt", str_detect(notiz, "Regen") ~ "Regen", TRUE ~ "geplant"),
    hinweis = case_when(str_detect(notiz, "Turnier") ~ str_extract(notiz, "\\S*Turnier\\S*"),
                        status == "gespielt" & str_detect(notiz, "Regen") ~ "Regen", TRUE ~ ""),
    art = case_when(str_starts(ort, "Halle") ~ "Halle", ort == "" ~ "unbekannt", TRUE ~ ort),
    tag = paste0(as.integer(format(datum, "%d")), ".", as.integer(format(datum, "%m")), "."),
    wochentag = c("So", "Mo", "Di", "Mi", "Do", "Fr", "Sa")[as.POSIXlt(datum)$wday + 1],
    spieler = as.integer(Reduce(`+`, alle$m[!alle$gast])),
    gaeste = as.integer(Reduce(`+`, alle$m[alle$gast]))
  ) |>
  mutate(datum = format(datum)) |>
  select(id, datum, tag, wochentag, ort, art, status, hinweis, spieler, gaeste)

letzter <- max(which(termine$status == "gespielt"))
personen <- alle |>
  transmute(name = kurz, vorname = vor, gast, anzahl, teil = lapply(m, \(x) as.integer(x[seq_len(letzter)]))) |>
  arrange(gast, desc(anzahl), name)

out <- list(termine = termine[seq_len(letzter), ], spieler = personen,
            von = termine$datum[1], stand = termine$datum[letzter])
write_json(out, "public/data/daten.json", auto_unbox = TRUE)

t <- out$termine
cat("Termine:", nrow(t), "| gespielt:", sum(t$status == "gespielt"), "| Regen:", sum(t$status == "Regen"),
    "| von", out$von, "bis", out$stand, "\n")
print(as.data.frame(t), row.names = FALSE)
print(as.data.frame(personen[, c("name", "gast", "anzahl")]), row.names = FALSE)
