import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it } from 'vitest'
import { ThemeProvider } from '../app/ThemeProvider'
import { ThemeToggle } from '../components/ThemeToggle'
import { clubs } from '../data'
import { loadMembers } from '../lib/register-member'
import { RegisterPage } from '../pages/RegisterPage'

afterEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

it('giữ giao diện tối sau khi mở lại trang', () => {
  localStorage.setItem('eduhub-theme', 'light')
  const toggle = <ThemeProvider><ThemeToggle /></ThemeProvider>
  const page = render(toggle)
  fireEvent.click(screen.getByRole('button', { pressed: false }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  page.unmount()
  render(toggle)
  expect(screen.getByRole('button', { pressed: true })).toBeInTheDocument()
})

it('báo lỗi khi để trống, khóa nút lúc gửi và chặn email trùng', async () => {
  const form = <MemoryRouter><RegisterPage /></MemoryRouter>
  const page = render(form)
  fireEvent.click(screen.getByRole('button'))
  expect(await screen.findByText('MSSV gồm đúng 10 chữ số.')).toBeInTheDocument()

  function submit() {
    const [studentId, name, email] = screen.getAllByRole('textbox')
    fireEvent.change(studentId, { target: { value: '1234567890' } })
    fireEvent.change(name, { target: { value: 'Minh An' } })
    fireEvent.change(email, { target: { value: 'an@example.com' } })
    fireEvent.change(screen.getByRole('combobox'), { target: { value: clubs[0].id } })
    fireEvent.click(screen.getByRole('button'))
  }

  submit()
  expect(screen.getByRole('button', { name: 'Đang gửi…' })).toBeDisabled()
  await screen.findByText('Đăng ký thành công', {}, { timeout: 2500 })
  page.unmount()
  render(form)
  submit()
  expect(await screen.findByRole('alert', {}, { timeout: 2500 })).toHaveTextContent('Email này đã đăng ký.')
  expect(loadMembers()).toHaveLength(1)
})
