/**
 * Paste into a standalone Google Apps Script project and run createPlaytestForm.
 * Each run creates a new, unpublished form. Open the editor link in the
 * execution log to preview it, choose who can respond and publish it.
 */
function createPlaytestForm() {
  const form = FormApp.create('The Shape of Home — Playtest', false)
    .setDescription('Thanks for playing! I’d love to hear what you thought, even if you stopped early.')
    .setCollectEmail(false)
    .setPublishingSummary(false)
    .setShuffleQuestions(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage('Thanks for playing The Shape of Home and sharing your experience!')

  function section(title) {
    return form.addPageBreakItem().setTitle(title)
  }

  function choice(title) {
    return form.addMultipleChoiceItem().setTitle(title).setRequired(true)
  }

  function paragraph(title) {
    return form.addParagraphTextItem().setTitle(title).setRequired(false)
  }

  // Google Forms cannot branch on checkboxes. Keep the quit option separate
  // so players who stopped early never have to read the ending descriptions.
  const finished = choice('Did you finish the game at least once?')

  const quit = section('Where you stopped')
  paragraph('Why did you quit before finishing the game?')

  const endings = section('Your endings')
  form.addCheckboxItem()
    .setTitle('Which endings did you experience?')
    .setHelpText('Check all that apply, including any you saw on replays.')
    .setChoiceValues([
      'Circle and happy villagers',
      'Squares having tea',
      'Green triangle in the mountains',
      'Lone triangle',
      'Secret ending',
    ])
    .setRequired(true)

  choice('Did the ending answer the theme of the game?')
    .setChoiceValues(['Yes', 'No'])
    .showOtherOption(true)

  const trouble = choice('What gave you the most trouble?')
  const troubleDetails = section('What was difficult?')
  paragraph('Which things gave you trouble?')

  const improvements = section('Improving the game')
  const suggestion = choice('Is there anything you think would improve the game?')
  const suggestionDetails = section('Your suggestions')
  paragraph('What would you change or add?')

  // Both paths share the same response columns for these three questions.
  const common = section('A few last questions')
  choice('What did you think about the art style?')
    .setChoiceValues(['Cutesy', 'Kawaii', 'Fucking adorable'])

  form.addTextItem()
    .setTitle('What games did this remind you of?')
    .setRequired(false)

  choice('What did you play it on?')
    .setHelpText('On a phone, choose iPhone or Android regardless of browser.')
    .setChoiceValues(['Firefox', 'Chrome', 'iPhone', 'Android, any browser'])
    .showOtherOption(true)

  finished.setChoices([
    finished.createChoice('I quit before finishing the game', quit),
    finished.createChoice('I reached one or more endings', endings),
  ])

  // A page break sets the exit from the section immediately BEFORE it.
  // Leave the quit section for the common questions, skipping all ending feedback.
  endings.setGoToPage(common)

  trouble.setChoices([
    trouble.createChoice('Nothing', improvements),
    trouble.createChoice('A few things', troubleDetails),
  ])
  suggestion.setChoices([
    suggestion.createChoice('No opinion', common),
    suggestion.createChoice('Yes', suggestionDetails),
  ])

  console.log('Open the form editor at ' + form.getEditUrl())
}
