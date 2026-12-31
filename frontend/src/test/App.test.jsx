import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { validateImageFile } from '../utils/constants';

describe('METRALENS Frontend Routing & Validation', () => {
  it('renders the Landing Page with SIH26034 branding', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/AI-Assisted Legal Metrology Compliance/i)).toBeInTheDocument();
    expect(screen.getAllByText(/SIH26034/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renders the Login Page with preview role launchers', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/Sign in to METRALENS/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Admin UI/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Inspector UI/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Consumer UI/i })).toBeInTheDocument();
  });

  it('validates allowed image types and file size limits', () => {
    const validFile = new File(['abc'], 'label.jpg', { type: 'image/jpeg' });
    expect(validateImageFile(validFile)).toBeNull();

    const invalidType = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    expect(validateImageFile(invalidType)).toMatch(/Unsupported file type/i);

    const oversized = new File([new Uint8Array(11 * 1024 * 1024)], 'big.png', { type: 'image/png' });
    expect(validateImageFile(oversized)).toMatch(/exceeds the 10 MB/i);
  });
});
