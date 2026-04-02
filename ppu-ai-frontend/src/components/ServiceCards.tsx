export function ServiceCards({ services, selectedServiceId, onSelect }: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">
      {services.map((service: any) => {
        const isSelected = selectedServiceId === service.serviceId;
        return (
          <div
            key={service.serviceId}
            onClick={() => onSelect(service.serviceId)}
            className={`p-6 rounded-xl cursor-pointer transition-all duration-300 border ${
              isSelected
                ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_30px_rgba(37,99,235,0.15)] scale-105 z-10'
                : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900 group'
            }`}
          >
            <h3 className={`text-xl font-bold mb-2 ${isSelected ? 'text-blue-200' : 'text-slate-100 group-hover:text-blue-100'}`}>
              {service.name}
            </h3>
            <p className="text-slate-400 text-sm mb-4 leading-relaxed">{service.description}</p>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-md text-sm font-semibold border border-emerald-500/20">
                {service.priceInMicroAlgo / 1000000} ALGO
              </span>
              <span className="text-slate-500 text-xs">per request</span>
            </div>
          </div>
        );
      })}
    </div>
  )
}
