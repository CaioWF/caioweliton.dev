import { describe, test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Experience } from './experience'

describe('Experience', () => {
  test('mostra a primeira empresa por padrão', () => {
    render(<Experience locale="pt" />)
    expect(screen.getByText('Desenvolvedor Full Stack Sênior')).toBeInTheDocument()
    expect(screen.queryByText('Desenvolvedor de Software Pleno')).not.toBeInTheDocument()
  })

  test('empresa com mais de um cargo mostra os cargos empilhados', async () => {
    const user = userEvent.setup()
    render(<Experience locale="pt" />)
    await user.click(screen.getByRole('tab', { name: /Compass UOL/ }))
    expect(screen.getByText('Desenvolvedor de Software Sênior')).toBeInTheDocument()
    expect(screen.getByText('Desenvolvedor de Software Pleno')).toBeInTheDocument()
  })

  test('clicar em outra empresa troca o conteúdo', async () => {
    const user = userEvent.setup()
    render(<Experience locale="pt" />)
    await user.click(screen.getByRole('tab', { name: /Casa Magalhães/ }))
    expect(screen.getByText('Desenvolvedor de Software Júnior')).toBeInTheDocument()
    expect(screen.getByText('Estágio em Desenvolvimento de Software')).toBeInTheDocument()
  })
})
