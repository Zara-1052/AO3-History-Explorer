// src/components/Layout/Header.tsx
import { Container } from '../common/Container';
import { ThemeToggle } from '../common/ThemeToggle';
import mark from '../../../icon.png';

export function Header() {
  return (
    <header className="masthead surface">
      <Container className="flex items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 sm:gap-3">
          <img src={mark} alt="" width="50" height="50" />
          AO3 History Explorer
        </h1>
        <ThemeToggle />
      </Container>
    </header>
  );
}
