export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            🔧 Panel de Administración
          </h2>
          <p className="text-gray-600 mb-6">
            Panel de control para administradores
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-lg p-6 text-center">
              <div className="text-3xl mb-2">📅</div>
              <h3 className="font-semibold text-gray-800">Reservar Pista</h3>
              <p className="text-sm text-gray-500 mt-1">
                Reservar para cualquier apartamento
              </p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-6 text-center">
              <div className="text-3xl mb-2">🔑</div>
              <h3 className="font-semibold text-gray-800">Gestionar Contraseñas</h3>
              <p className="text-sm text-gray-500 mt-1">
                Ver y resetear contraseñas
              </p>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-6 text-center">
              <div className="text-3xl mb-2">📋</div>
              <h3 className="font-semibold text-gray-800">Ver Reservas</h3>
              <p className="text-sm text-gray-500 mt-1">
                Todas las reservas del sistema
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-500 mt-8 text-center">
            TASK-007 a TASK-010 implementarán estas funcionalidades
          </p>
        </div>
      </div>
    </div>
  )
}
