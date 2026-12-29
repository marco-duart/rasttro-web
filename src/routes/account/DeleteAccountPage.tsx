import { Link } from 'react-router';
import { legalLink, legalList, legalText } from '../legal/legalStyles';
import { ContactEmail, LegalLayout, LegalSection } from '../legal/LegalLayout';
import { DeleteAccountSection } from './DeleteAccountSection';

/** Página pública de exclusão de conta (exigida pela Google Play). Quem está logado exclui aqui mesmo. */
export function DeleteAccountPage() {
  return (
    <LegalLayout title="Excluir minha conta do Rasttro" updatedAt="29 de dezembro de 2026">
      <LegalSection title="O que é apagado">
        <ul className={legalList}>
          <li>Seu acesso ao Rasttro e a ligação com os motoclubes em que você está.</li>
          <li>O nome, o e-mail, o WhatsApp e a foto da sua conta que o Rasttro guarda.</li>
          <li>As notificações no seu celular.</li>
        </ul>
        <p className={legalText}>
          O e-mail e a senha só são apagados se você não os usar em outro aplicativo da M.A. Axis.
        </p>
      </LegalSection>

      <LegalSection title="O que fica com o motoclube">
        <p className={legalText}>
          As presenças, as mensalidades, os lançamentos de caixa e as atas são registros do clube e continuam com ele. Sua
          ficha é desligada e vira "Integrante excluído", sem nome, foto nem contatos. O que alguém escreveu sobre você no
          texto de uma ata ou de um aviso não muda: para isso, fale com a diretoria. Mais detalhes na{' '}
          <Link className={legalLink} to="/privacidade">
            Política de Privacidade
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="Como excluir">
        <ul className={legalList}>
          <li>No aplicativo: abra Mais e toque em "Excluir minha conta do Rasttro" (sem clube, o botão fica na escolha de clube).</li>
          <li>No site: entre e confirme abaixo.</li>
          <li>
            Sem conseguir entrar: peça pelo e-mail <ContactEmail />, a partir do endereço cadastrado.
          </li>
        </ul>
        <p className={legalText}>
          Quem é a única pessoa que administra um clube com outros integrantes precisa antes dar o cargo de Presidente a
          outra pessoa.
        </p>
      </LegalSection>

      <LegalSection title="Confirmar a exclusão">
        <DeleteAccountSection />
      </LegalSection>
    </LegalLayout>
  );
}
