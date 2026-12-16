// Single source of truth for every subject on the site.
// Adding a new subject = add a folder in src/data/<slug>/ (theory/programs/quiz .json), one line in subjectList.js and the imports below.
import { SUBJECT_LIST } from './subjectList.js'
import python_theory from './data/python/theory.json'
import python_programs from './data/python/programs.json'
import python_quiz from './data/python/quiz.json'
import mysql_theory from './data/mysql/theory.json'
import mysql_programs from './data/mysql/programs.json'
import mysql_quiz from './data/mysql/quiz.json'
import java_theory from './data/java/theory.json'
import java_programs from './data/java/programs.json'
import java_quiz from './data/java/quiz.json'
import php_theory from './data/php/theory.json'
import php_programs from './data/php/programs.json'
import php_quiz from './data/php/quiz.json'
import advjava_theory from './data/advjava/theory.json'
import advjava_programs from './data/advjava/programs.json'
import advjava_quiz from './data/advjava/quiz.json'
import html_theory from './data/html/theory.json'
import html_programs from './data/html/programs.json'
import html_quiz from './data/html/quiz.json'
import css_theory from './data/css/theory.json'
import css_programs from './data/css/programs.json'
import css_quiz from './data/css/quiz.json'
import javascript_theory from './data/javascript/theory.json'
import javascript_programs from './data/javascript/programs.json'
import javascript_quiz from './data/javascript/quiz.json'
import sql_theory from './data/sql/theory.json'
import sql_programs from './data/sql/programs.json'
import sql_quiz from './data/sql/quiz.json'
import sql_challenges from './data/sql/challenges.json'
import html_challenges from './data/html/challenges.json'
import css_challenges from './data/css/challenges.json'
import js_challenges from './data/javascript/challenges.json'

const DATA = {
  python: { theory: python_theory, programs: python_programs, quiz: python_quiz },
  mysql: { theory: mysql_theory, programs: mysql_programs, quiz: mysql_quiz },
  java: { theory: java_theory, programs: java_programs, quiz: java_quiz },
  php: { theory: php_theory, programs: php_programs, quiz: php_quiz },
  advjava: { theory: advjava_theory, programs: advjava_programs, quiz: advjava_quiz },
  html: { theory: html_theory, programs: html_programs, quiz: html_quiz, challenges: html_challenges },
  css: { theory: css_theory, programs: css_programs, quiz: css_quiz, challenges: css_challenges },
  javascript: { theory: javascript_theory, programs: javascript_programs, quiz: javascript_quiz, challenges: js_challenges },
  sql: { theory: sql_theory, programs: sql_programs, quiz: sql_quiz, challenges: sql_challenges },
}

export const subjects = SUBJECT_LIST.map((m) => ({ ...m, ...DATA[m.slug] }))

export const getSubject = (slug) => subjects.find((s) => s.slug === slug)
