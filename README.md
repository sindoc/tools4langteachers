<div align="center">

# CEFR Dashboard

**Tools for language teachers**, one of the digital products of [Lutino](https://lutino.io/)

**See where a student is on the CEFR, and what to teach next.**

[**Open the planner**](https://sindoc.github.io/tools4langteachers/) &nbsp;·&nbsp; [Run it on your computer](#run-it-on-your-computer) &nbsp;·&nbsp; [Privacy](#where-your-students-are-kept) &nbsp;·&nbsp; [What is new (RSS)](https://sindoc.github.io/tools4langteachers/feed.xml)

[![site](https://github.com/sindoc/tools4langteachers/actions/workflows/site.yml/badge.svg)](https://github.com/sindoc/tools4langteachers/actions/workflows/site.yml)
[![Code: GPL v3](https://img.shields.io/badge/code-GPLv3-1747c9)](LICENSE)
![Python 3.9+](https://img.shields.io/badge/python-3.9%2B-1747c9)
![No dependencies](https://img.shields.io/badge/dependencies-none-ffd83d)

<a href="https://sindoc.github.io/tools4langteachers/"><img src="docs/planner.png" width="820" alt="The planner: a blue staircase of CEFR levels, with an example student between A2 and B1"></a>

</div>

## Plan for one student in five minutes

1. **Start a new student.** Use a nickname or initials.
2. **Set four levels**: listening, reading, speaking and writing. Pick the highest level that is true on most days.
3. **Read "Teach next".** It starts with the weakest skill and lists the next can-do goals.
4. **Tick a goal** when you have seen the student do it more than once.
5. **Move the level up** when most goals are ticked.

## Let it guide you

Press play at the foot of any tab for an **audio walkthrough**: a calm voice, a short text to read along, and a
frame around the part of the page it is talking about. Play it at 1×, 1.5× or 2×, pause to do a step, then go on.

- On **A student** it follows the levels you set: how to check them, how to teach the weakest skill, which language
  to teach, and how to shape the lesson. Change a level and it changes what it says.
- On **By level** it explains how to teach each skill at the level you choose on the staircase.

It never says or sends the name of a student. The teaching advice was written for this tool: please review it.

## What is inside

| Tab | Use it to |
|---|---|
| **A student** | Keep a profile per student, see the next goals, and the grammar and vocabulary to teach now |
| **Oxford Discover 5** | See which units suit the level, with an easier and a harder goal for each project |
| **By level** | Read what a learner can do at a level, and not yet; copy it as a checklist |
| **One scale, all levels** | Compare one ability from Pre-A1 to C2 |
| **Search** | Find any descriptor by word, in English or French. Synonyms count: *movie* finds *film*, *vacation* finds *holiday* |
| **Quiz me** | Practise recognising levels |
| **Notes** | Read how the data was made, and its limits |

<table>
<tr>
<td width="50%"><img src="docs/od5.png" alt="Oxford Discover 5 units coloured by grammar level"></td>
<td width="50%"><img src="docs/ladder.png" alt="One CEFR scale from B1 to C2, with conditions highlighted"></td>
</tr>
<tr>
<td align="center"><sub>Which units are really B1?</sub></td>
<td align="center"><sub>What changes from one level to the next?</sub></td>
</tr>
</table>

## Where your students are kept

| | On the website | On your computer |
|---|---|---|
| **Stored in** | The browser you are using | `students.db`, a SQLite file |
| **Sent anywhere?** | No | No |
| **Seen in your other browsers** | No | Yes, on the same computer |
| **Clearing browser data** | Deletes them | Does not touch them |
| **Backup** | None | Stop the tool and copy the file |

The page loads its font from Google Fonts; student data is not part of that request.
Keep health and family details out, wherever you use it.

## Run it on your computer

You need [Python](https://www.python.org/downloads/) 3.9 or newer, and nothing else.

```bash
git clone https://github.com/sindoc/tools4langteachers.git
cd tools4langteachers
python langlearning.py start      # opens http://localhost:8460/
python langlearning.py status
python langlearning.py stop
```

On Windows you can double-click `start.cmd`. On macOS and Linux the command may be `python3`.
Only your own computer can open it.

<details>
<summary><b>Options, and questions you can ask the database</b></summary>

`start` also takes `--port 9000`, `--no-browser`, `--foreground` and `--dir DIR`, for a folder with its own `site/` and `students.db`.

```sql
-- everyone still below B1 in writing
SELECT name, writing FROM students WHERE writing IN ('Pre-A1', 'A1', 'A2', 'A2+');

-- goals ticked per student
SELECT name, count(descriptor) AS ticked
FROM students LEFT JOIN goals ON goals.student = students.id
GROUP BY students.id ORDER BY ticked DESC;
```

`goals.descriptor` is the number shown as `#320` on the page, and `n` in `xml/cefr/`.

</details>

## How it is made

The content is **XML that says what things are**: a scale, a descriptor, the condition inside a descriptor, a unit,
a writing goal. **XSLT 3.0** makes the page from it, and the data for the scripts.

```mermaid
flowchart LR
  P["xml/pages<br>DocBook 5 prose<br>+ interactive parts"] --> X
  C["xml/cefr<br>levels, scales,<br>descriptors"] --> X
  O["xml/course<br>books, units,<br>inventory"] --> X
  L["xml/synonyms.xml"] --> X
  N["xml/changes.xml"] --> X
  X{{"xslt/planner.xsl<br>Saxon-HE 12"}} --> H["site/index.html"]
  X --> J["site/data/*.json"]
  X --> F["site/feed.xml<br>RSS 2.0"]
  W["web/<br>style.css, js/"] --> S["site/"]
  H --> S
  J --> S
```

This is how the XML looks:

```xml
<descriptor n="9" level="B1">
  <can xml:lang="en">Can understand the main points made in clear standard language or a familiar variety ...</can>
  <can xml:lang="fr">Peut comprendre les points principaux d’une intervention sur des sujets familiers ...</can>
</descriptor>

<unit n="4">
  <title>Teeth: Not Just for Eating</title>
  <grammar level="B1">Modals of certainty</grammar>
  <speaking>Comparing things</speaking>
  <reading genre="Informational">Using visuals</reading>
</unit>
```

| Vocabulary | For | Namespace |
|---|---|---|
| `cefr` | Levels, skills, scales, descriptors, summaries | `https://sindoc.github.io/tools4langteachers/ns/cefr` |
| `course` | Books, units, projects, advice, language to teach | `https://sindoc.github.io/tools4langteachers/ns/course` |
| `lexicon` | Synonyms for the search | `https://sindoc.github.io/tools4langteachers/ns/lexicon` |
| `site` | Pages and their interactive parts | `https://sindoc.github.io/tools4langteachers/ns/site` |
| DocBook 5 | All prose: titles, paragraphs, links | `http://docbook.org/ns/docbook` |

[`schema/planner.rnc`](schema/planner.rnc) defines them all, in RELAX NG.

## Review it or change it

| To change | Edit |
|---|---|
| What the summaries say a learner can do, and not yet | `xml/cefr/summaries.xml` |
| Which words of a descriptor are a condition (highlighted) | `<condition>` in `xml/cefr/listening.xml`, `reading.xml` ... |
| The level of a unit, or its easier and harder goals | `xml/course/oxford-discover.xml` |
| The advice about a student | `<advice>` in the same file |
| What to teach at each level | `xml/course/core-inventory.xml` |
| What the audio companion says | `xml/companion.xml`, then [record it](#record-the-audio-companion) |
| What is new, in the [RSS feed](https://sindoc.github.io/tools4langteachers/feed.xml) | `xml/changes.xml`: add a change on top for every release. Its pictures are PNG files in `web/img/` |
| Words the search treats as the same | `xml/synonyms.xml` |
| The text of a page | `xml/pages/` |
| The Lutino bar and the foot of every page | `xml/lutino.xml`, `xml/colophon.xml` |
| How it all looks in HTML | `xslt/`, `web/style.css` |

**Teachers:** the [review page](https://sindoc.github.io/tools4langteachers/review.html) has the parts that need your
judgement, with room for comments, on screen or on paper. You can also edit these on GitHub with the pencil button, or
[open an issue](https://github.com/sindoc/tools4langteachers/issues) and quote the number of the descriptor, such as #320.

Then make the site:

```bash
python build.py                                # needs Java 8 or newer; downloads Saxon-HE and Jing once
python -m unittest tests.test_langlearning tests.test_feed
node --test tests/search.test.mjs              # needs Node.js; the tool itself does not
node --test tests/walkthrough.test.mjs
```

`build.py` validates every file, then [`xslt/check.xsl`](xslt/check.xsl) checks what a schema cannot: that every goal
exists, that the three goals of a project go up in level, that every unit named in the inventory is in its book.
Do not edit `site/`: it is made by the build, and kept here so that the tool runs without Java.
A push to `main` is tested, built again and published to GitHub Pages.

### Record the audio companion

```bash
python -m pip install kokoro-onnx soundfile    # Python 3.11 or newer; only to record
python build.py && python narrate.py && python build.py
```

Only new and changed lines are recorded, on your own computer. The voice and its speed are at the top of
[`narrate.py`](narrate.py). You can also leave it: a line that is not recorded yet is read by the voice of the browser,
which sounds less natural and, in some browsers, comes from an online service.

## More from SinDoc

| Project | What it is |
|---|---|
| [Lutino](https://lutino.io/) | Digital products, consulting and an institute |
| [The Diary of a #DataCitizen](https://lutino.substack.com/) | Podcast and blog |
| [KnowYourAI](https://github.com/sindoc/knowyourai-framework) | A risk framework for AI |
| [Public Knowledge Graph](https://sindoc.github.io/website/) | Linked notes on data and AI |
| [Open Source tools for Collibra](https://github.com/sindoc/collibra) | For interacting with the Collibra platform |
| [Singine](https://github.com/sindoc/singine) | A command line that runs agents and local tools |
| [SilkPage](https://github.com/sindoc/silkpage) | Websites from XML |

[GitHub](https://github.com/sindoc) · [LinkedIn](https://www.linkedin.com/in/sinaheshmati) · [YouTube](https://youtube.com/@sindoc42) · [Mastodon](https://mastodon.social/@sindoc) · [Bluesky](https://bsky.app/profile/sindoc.bsky.social) · [X](https://x.com/sindoc) · [Reddit](https://www.reddit.com/user/sindoc42) · [Strava](https://www.strava.com/athletes/72432385)

## Licence and sources

The code is under the [GNU GPL v3](LICENSE). **The teaching content is not**: the CEFR descriptors are
© Council of Europe, 2020, for non-commercial use with the source named. See [NOTICE.md](NOTICE.md) before
you reuse them. This project is not affiliated with the Council of Europe, the British Council, Eaquals or
Oxford University Press.

Made with ❤️ by [Sina K. Heshmati aka. SinDoc](https://github.com/sindoc) as Free Software.
