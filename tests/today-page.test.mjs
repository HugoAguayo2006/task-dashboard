import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TodayPage } from '../src/pages/TodayPage.tsx'
import { addDaysISO, todayISO } from '../src/utils/dates.ts'

globalThis.React = React

const filters = { query: '', listIds: [], source: 'all', status: 'all', priority: 'all', dateScope: 'today' }

function task(id, dueDate, extras = {}) {
  return {
    id, title: id, description: '', dueDate, dueTime: '09:00', listId: 'personal',
    color: '#60a5fa', completed: false, priority: 'medium', tags: [], source: 'manual',
    createdAt: '', updatedAt: '', ...extras,
  }
}

test('the today summary counts the same pending tasks shown in the today group', () => {
  const today = todayISO()
  const tasks = [
    task('one', today),
    task('two', today),
    task('three', today),
    task('earlier recurrence', addDaysISO(-1), { recurrenceId: 'series' }),
    task('today recurrence', today, { recurrenceId: 'series' }),
  ]
  const html = renderToStaticMarkup(React.createElement(TodayPage, {
    filters, lists: [], tasks, onComplete() {}, onCreateTodayTask() {},
    onEdit() {}, onFiltersChange() {}, onOpen() {},
  }))

  assert.match(html, /<span>3<\/span><p>Para hoy<\/p>/)
  assert.match(html, /3 pendientes/)
  assert.doesNotMatch(html, /today recurrence/)
})
