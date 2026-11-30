import { useMemo, useState } from 'react'
import './App.css'
import { SettingsPage } from './components/pages/SettingsPage.jsx'
import { useAppearance } from './hooks/useAppearance.js'
import { loadVLibras } from './services/vlibras.js'
import { Container } from './components/Container.jsx'
import { Footer } from './components/Footer.jsx'
import { GridContainer } from './components/GridContainer.jsx'
import { Header } from './components/Header.jsx'
import { LoadingSpinner } from './components/LoadingSpinner.jsx'
import { LoginPage } from './components/LoginPage.jsx'
import { Sidebar } from './components/Sidebar.jsx'
import { CatalogPage } from './components/pages/CatalogPage.jsx'
import { availableUnits, products } from './data/catalog.js'
import { ReceiptsPage } from './components/pages/ReceiptsPage.jsx'
import { DemandsPage } from './components/pages/DemandsPage.jsx'
import { OrdersPage } from './components/pages/OrdersPage.jsx'
import { OverviewPage } from './components/pages/OverviewPage.jsx'
import { ProposalsPage } from './components/pages/ProposalsPage.jsx'
import { QualityPage } from './components/pages/QualityPage.jsx'
import { SuppliersPage } from './components/pages/SuppliersPage.jsx'
import { TraceabilityPage } from './components/pages/TraceabilityPage.jsx'
import { ClarificationsPage } from './components/pages/ClarificationsPage.jsx'
import { CompanyProfilePage } from './components/pages/CompanyProfilePage.jsx'
import { askQuestion, answerQuestion } from './domain/clarifications.js'
import { saveCompanyProfile } from './domain/companyProfiles.js'
import { inspectLot, openIssue, registerDocument, resolveIssue, respondToIssue } from './domain/lotRecords.js'
import { useDemoSession } from './hooks/useDemoSession.js'
import { useCompanyRegistry } from './hooks/useCompanyRegistry.js'
import { useSiviData } from './hooks/useSiviData.js'
import { scopeSiviData } from './domain/scopeSiviData.js'
import {
  acceptProposal,
  addSupplierResource,
  advanceOrderStage,
  buyCatalogItem,
  confirmReceipt,
  createDemand,
  createProposal,
  recordResourceReview,
} from './domain/siviActions.js'

const projectInfo = {
  systemName: 'SIVI',
  productName: 'Sistema Integrado de Vendas Industriais',
  contextLabel: 'Vendas industriais conectadas',
  dataMode: 'Dados demonstrativos',
  year: '2026',
}

function LoadError({ message, onRetry }) {
  return (
    <section className="load-error" role="alert">
      <img src="/assets/em-pe.png" alt="" />
      <div>
        <p className="section-kicker">CARREGAMENTO LOCAL</p>
        <h1>Não foi possível abrir o painel</h1>
        <p>{message}</p>
        <button className="button button-primary" type="button" onClick={onRetry}>Tentar novamente</button>
      </div>
    </section>
  )
}

function SessionLoading() {
  return (
    <Container>
      <div className="session-loading" role="status">
        <img src="/assets/head-mark.png" alt="" />
        <span>Restaurando o perfil demonstrativo...</span>
      </div>
    </Container>
  )
}

function App() {
  const [activeView, setActiveView] = useState('overview')
  const [catalogProduct, setCatalogProduct] = useState(null)
  const [selectedDemandId, setSelectedDemandId] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const { registrations, options, register } = useCompanyRegistry()
  const { session, ready: sessionReady, signIn, signOut, updateAccount } = useDemoSession(options)
  const { data, setData, loading, error, reload } = useSiviData()
  const scopedData = useMemo(() => scopeSiviData(data, session, registrations), [data, session, registrations])

  const [appearance, setAppearance] = useAppearance()
  const [librasStatus, setLibrasStatus] = useState('idle')

  async function handleLoadLibras() {
    setLibrasStatus('loading')
    try {
      await loadVLibras()
      setLibrasStatus('ready')
    } catch {
      setLibrasStatus('error')
    }
  }

  function handleSaveAccount(profile) {
    if (profile.role !== session.role || profile.company !== session.company) {
      setSelectedDemandId('')
      setSelectedOrderId('')
    }
    updateAccount(profile)
  }

  function updateData(action) {
    setData((current) => current ? action(current) : current)
  }

  function handleNavigate(view, recordId) {
    setCatalogProduct(null)
    if (['detalhe', 'qualidade', 'rastreabilidade'].includes(view)) setSelectedOrderId(recordId || '')
    else if (recordId) setSelectedDemandId(recordId)
    setActiveView(view)
  }

  function handleLogin(profile) {
    signIn(profile)
    setActiveView('overview')
    setSelectedDemandId('')
    setSelectedOrderId('')
  }

  function handleLogout() {
    signOut()
    setActiveView('overview')
    setSelectedDemandId('')
    setSelectedOrderId('')
  }

  function handleCreateDemand(fields) {
    updateData((current) => createDemand(current, fields))
  }

  function handleCreateProposal(fields) {
    updateData((current) => createProposal(current, fields))
  }

  function handleAcceptProposal(proposalId) {
    updateData((current) => acceptProposal(current, proposalId))
  }

  function handleAdvanceOrder(orderId) {
    updateData((current) => advanceOrderStage(current, orderId))
  }

  function handleRecordInspection(fields) {
    updateData((current) => inspectLot(current, session, fields))
  }

  function handleAddResource(fields) {
    updateData((current) => addSupplierResource(current, fields))
  }

  function handleReviewResource(resourceId) {
    updateData((current) => recordResourceReview(current, resourceId))
  }

  function renderPage() {
    if (!scopedData) return null

    switch (activeView) {
      case 'configuracoes':
        return <SettingsPage session={session} options={options} onSaveAccount={handleSaveAccount}
          appearance={appearance} onAppearance={setAppearance}
          librasStatus={librasStatus} onLoadLibras={handleLoadLibras} />
      case 'perfil':
        return <CompanyProfilePage data={scopedData} session={session} onSave={(fields) => updateData((current) => saveCompanyProfile(current, session, fields))} />
      case 'esclarecimentos':
        return <ClarificationsPage data={scopedData} session={session} demandId={selectedDemandId} onSelect={setSelectedDemandId}
          onAsk={(id, text) => updateData((current) => askQuestion(current, session, id, text, registrations))}
          onAnswer={(id, questionId, text) => updateData((current) => answerQuestion(current, session, id, questionId, text))} />
      case 'catalogo':
        return session.role === 'buyer' && <CatalogPage orders={scopedData.orders} onNavigate={handleNavigate}
          stock={Object.fromEntries(products.map((item) => [item.id, availableUnits(item, data.orders)]))}
          onBuy={(id, quantity, orderId) => updateData((current) => buyCatalogItem(current, session, id, quantity, orderId))}
          onPrepareDemand={(product) => {
          handleNavigate('demandas')
          setCatalogProduct(product)
        }} />
      case 'recebimentos':
        return session.role === 'buyer' && <ReceiptsPage orders={scopedData.orders} onNavigate={handleNavigate}
          onConfirm={(id) => updateData((current) => confirmReceipt(current, session, id))} />
      case 'demandas':
        return session.role === 'buyer'
          ? <DemandsPage demands={scopedData.demands} buyerCompany={session.company} initialProduct={catalogProduct} onNavigate={handleNavigate} onCreateDemand={handleCreateDemand} />
          : null
      case 'fornecedores':
        return <SuppliersPage data={scopedData} session={session} selectedDemandId={selectedDemandId} onSelectDemand={setSelectedDemandId} onNavigate={handleNavigate} />
      case 'propostas':
        return <ProposalsPage data={scopedData} session={session} selectedDemandId={selectedDemandId} onCreateProposal={handleCreateProposal} onAcceptProposal={handleAcceptProposal} />
      case 'pedidos':
        return <OrdersPage data={scopedData} onAdvanceOrder={handleAdvanceOrder} onNavigate={handleNavigate} canReportStage={session.role === 'supplier'} />
      case 'qualidade':
        return (
          <QualityPage
            data={scopedData}
            initialOrderId={selectedOrderId}
            onNavigate={handleNavigate}
            onRecordInspection={handleRecordInspection}
            onAddResource={handleAddResource}
            onReviewResource={handleReviewResource}
            canInspect={session.role === 'buyer'}
            canManageResources={session.role === 'supplier'}
            supplierCompany={session.role === 'supplier' ? session.company : ''}
          />
        )
      case 'detalhe':
      case 'rastreabilidade':
        return <TraceabilityPage key={activeView} data={scopedData} session={session} initialOrderId={selectedOrderId}
          detail={activeView === 'detalhe'} onNavigate={handleNavigate}
          onRegister={(id, fields) => updateData((current) => registerDocument(current, session, id, fields))}
          onOpen={(id, text) => updateData((current) => openIssue(current, session, id, text))}
          onRespond={(id, issueId, text) => updateData((current) => respondToIssue(current, session, id, issueId, text))}
          onResolve={(id, issueId) => updateData((current) => resolveIssue(current, session, id, issueId))} />
      case 'overview':
      default:
        return <OverviewPage data={scopedData} session={session} onNavigate={handleNavigate} />
    }
  }

  if (!sessionReady) return <SessionLoading />
  if (!session) return <LoginPage onLogin={handleLogin} registrations={registrations} options={options} onRegister={register} />

  return (
    <Container>
      <Header
        systemName={projectInfo.systemName}
        productName={projectInfo.productName}
        contextLabel={projectInfo.contextLabel}
        dataMode={projectInfo.dataMode}
        session={session}
        onLogout={handleLogout}
      />
      <div className="workspace-layout">
        <Sidebar activeItem={activeView === 'detalhe' ? 'pedidos' : activeView} onNavigate={handleNavigate} session={session} />
        <GridContainer className="dashboard-content" aria-label="Conteúdo do SIVI">
          {loading && !scopedData ? <LoadingSpinner /> : null}
          {error && !scopedData ? <LoadError message={error} onRetry={reload} /> : null}
          {scopedData ? renderPage() : null}
        </GridContainer>
      </div>
      <Footer systemName={projectInfo.systemName} year={projectInfo.year} />
    </Container>
  )
}

export default App
