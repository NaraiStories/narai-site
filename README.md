# Narai ~ cinta dan harapan

Website pribadi penulis Narai, terhubung ke Notion.

## Setup Vercel

1. Upload folder ini ke GitHub
2. Connect ke Vercel
3. Tambahkan Environment Variables di Vercel:
   - `NOTION_API_KEY` = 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
   - `NOTION_DB_ID` = 376c65d38e1c8070ababce915b3853af

## Cara Tambah Cerita di Notion

### Short Story / Flash Fiction:
- Type: `standalone`
- Isi semua kolom
- Tulis isi cerita langsung di body halaman Notion

### Novel:
- Type: `novel`
- Isi EpisodeLabel (Bab / Chapter / Episode)
- Untuk setiap episode, buat entry baru dengan Type: `episode`
- Di kolom ParentNovel, isi dengan ID novel induknya

## Kolom Notion yang diperlukan
- Title, type, Genre, Language, Status, Excerpt, Date, EpisodeLabel, ParentNovel, Content
