import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { App } from './App'

vi.mock('./components/HabitatScene', () => ({
  HabitatScene: ({ onEvent }: { onEvent: (event: Record<string, unknown>) => void }) => (
    <div data-testid="mock-habitat-scene">
      <button type="button" onClick={() => onEvent({ type: 'evidence-inspected', vignetteId: 'deer-grazing', zoneId: 'meadow', source: 'animal-animation' })}>Inspect scene deer</button>
      <button type="button" onClick={() => onEvent({ type: 'evidence-inspected', vignetteId: 'mouse-seed-signs', zoneId: 'forest-edge', source: 'field-sign' })}>Inspect scene mouse signs</button>
      <button type="button" onClick={() => onEvent({ type: 'evidence-inspected', vignetteId: 'fox-feeding', zoneId: 'forest-edge', source: 'animal-animation' })}>Inspect scene fox</button>
      <button type="button" onClick={() => onEvent({ type: 'evidence-inspected', vignetteId: 'wolf-feeding', zoneId: 'water-edge', source: 'animal-animation' })}>Inspect scene wolf</button>
    </div>
  ),
}))

function evidenceForm(title: string) {
  const heading = screen.getByRole('heading', { name: title })
  const form = heading.closest('form')
  if (!form) {
    throw new Error(`No observation form found for ${title}.`)
  }
  return within(form)
}

describe('Ecosystem Fieldwork app', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('completes the anonymous evidence-to-CER mission through accessible controls', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Trace Energy Through the Field Site' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/student name/i)).not.toBeInTheDocument()

    const beginButton = screen.queryByRole('button', { name: 'Begin fieldwork' })
    await user.click(
      beginButton ?? screen.getByRole('button', { name: 'Start over' }),
    )
    expect(await screen.findByRole('button', { name: /Open field journal/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Open field journal/ }))
    expect(screen.getByText('Evidence choices are hidden.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Head lowered; chewing')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Inspect behavior' }))
    expect(
      screen.getByText(/Replay in progress: watch the deer posture and nearby clues/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/A deer lowers its head and chews meadow plants/i),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Inspect scene deer' }))
    await user.click(screen.getByRole('button', { name: /Open field journal/ }))
    let form = evidenceForm('Deer Grazing')
    await user.click(form.getByLabelText('Head lowered; chewing'))
    await user.click(form.getByLabelText('Mouth touching meadow plants'))
    await user.click(form.getByRole('button', { name: 'Record observation' }))
    await user.click(screen.getByRole('button', { name: 'Close field journal' }))

    await user.click(screen.getByRole('button', { name: /Forest-Edge/ }))
    await user.click(screen.getByRole('button', { name: /Open field journal/ }))
    await user.click(screen.getByRole('button', { name: 'Inspect signs' }))
    const fieldSignControl = screen.getByRole('button', {
      name: 'Locate field signs',
    })
    await waitFor(() => expect(fieldSignControl).toHaveFocus())
    await user.keyboard('{Enter}')
    expect(
      screen.getByText(/The field-sign area is highlighted. Examine it before recording/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/Small tracks end at a burrow beside plant seeds with tooth marks/i),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Open field journal/ }))
    expect(screen.getAllByText('Evidence choices are hidden.')).toHaveLength(2)
    expect(
      screen.queryByLabelText('Small tracks ending at a burrow'),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close field journal' }))
    await user.click(screen.getByRole('button', {
      name: 'Examine highlighted field signs',
    }))
    expect(
      screen.getByText(/Field signs examined. Open the journal to record the raw clues/i),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Inspect scene fox' }))
    await user.click(screen.getByRole('button', { name: /Open field journal/ }))
    form = evidenceForm('Mouse Tracks and Seeds')
    await user.click(form.getByLabelText('Small tracks ending at a burrow'))
    await user.click(form.getByLabelText('Plant seeds with tooth marks'))
    await user.click(form.getByRole('button', { name: 'Record observation' }))
    form = evidenceForm('Fox Feeding Near the Burrow')
    await user.click(form.getByLabelText('Head lowered; feeding motions'))
    await user.click(form.getByLabelText('Mouse burrow and small tracks'))
    await user.click(form.getByRole('button', { name: 'Record observation' }))
    await user.click(screen.getByRole('button', { name: 'Close field journal' }))

    await user.click(screen.getByRole('button', { name: /Water-Edge/ }))
    await user.click(screen.getByRole('button', { name: 'Inspect scene wolf' }))
    await user.click(screen.getByRole('button', { name: /Open field journal/ }))
    form = evidenceForm('Wolf and Deer Signs')
    await user.click(form.getByLabelText('Head lowered; feeding motions'))
    await user.click(form.getByLabelText('Hoofprints and a tuft of fur'))
    await user.click(form.getByRole('button', { name: 'Record observation' }))
    await user.click(screen.getByRole('button', { name: 'Build the food web' }))

    const addArrow = async (from: string, to: string) => {
      await user.click(screen.getByRole('button', { name: from }))
      await user.click(screen.getByRole('button', { name: to }))
    }
    await addArrow('Meadow Plants', 'Deer')
    await addArrow('Meadow Plants', 'Field Mouse')
    await addArrow('Field Mouse', 'Fox')
    await addArrow('Deer', 'Wolf')

    await user.selectOptions(screen.getByLabelText('Meadow Plants'), 'producer')
    await user.selectOptions(screen.getByLabelText('Deer'), 'primary-consumer')
    await user.selectOptions(screen.getByLabelText('Field Mouse'), 'primary-consumer')
    await user.selectOptions(screen.getByLabelText('Fox'), 'secondary-consumer')
    await user.selectOptions(screen.getByLabelText('Wolf'), 'secondary-consumer')
    await user.click(screen.getByRole('button', { name: 'Write the CER' }))

    await user.selectOptions(
      screen.getByLabelText('Pathway to explain'),
      'plants-deer-wolf',
    )
    await user.type(
      screen.getByLabelText('Editable claim'),
      ' meadow plants to deer and then to wolves through feeding.',
    )
    await user.click(screen.getByRole('checkbox', { name: /Deer Grazing/ }))
    await user.click(screen.getByRole('checkbox', { name: /Wolf and Deer Signs/ }))
    await user.type(
      screen.getByLabelText('Explain why the observations support your claim'),
      'Eating transfers energy from the meadow plants to the deer and then to the wolf.',
    )
    await user.click(screen.getByRole('button', { name: 'Check my explanation' }))

    expect(await screen.findByRole('heading', { name: 'Evidence trail ready for teacher review' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'View field report' }))
    expect(screen.getByRole('heading', { name: 'Field report ready for teacher review' })).toBeInTheDocument()
    const evidenceSummary = screen.getByText('evidence records').closest('article')
    expect(evidenceSummary).not.toBeNull()
    expect(within(evidenceSummary as HTMLElement).getByText('4')).toBeInTheDocument()
    expect(screen.queryByText(/student name/i)).not.toBeInTheDocument()
  }, 40_000)

  it('unlocks field-sign choices after a direct scene inspection without exposing fallback answers', async () => {
    const user = userEvent.setup()
    render(<App />)

    const beginButton = screen.queryByRole('button', { name: 'Begin fieldwork' })
    await user.click(
      beginButton ?? screen.getByRole('button', { name: 'Start over' }),
    )
    await user.click(screen.getByRole('button', { name: /Forest-Edge/ }))
    await user.click(screen.getByRole('button', { name: 'Inspect scene mouse signs' }))

    expect(
      screen.queryByText(/Small tracks end at a burrow beside plant seeds with tooth marks/i),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Open field journal/ }))
    expect(
      screen.getByLabelText('Small tracks ending at a burrow'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Plant seeds with tooth marks')).toBeInTheDocument()
  })

  it('lets a student choose the accessible field view without waiting for a scene failure', async () => {
    const user = userEvent.setup()
    render(<App />)

    const beginButton = screen.queryByRole('button', { name: 'Begin fieldwork' })
    await user.click(
      beginButton ?? screen.getByRole('button', { name: 'Start over' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Use accessible field view' }),
    )

    expect(
      screen.getByRole('heading', { name: 'Meadow Station' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/you selected the accessible field view/i),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('mock-habitat-scene')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Inspect evidence' }))
    expect(screen.getByLabelText('Head lowered; chewing')).toBeInTheDocument()
  })
})
