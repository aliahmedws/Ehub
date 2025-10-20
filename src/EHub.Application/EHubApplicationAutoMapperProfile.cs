using AutoMapper;
using EHub.Staffs;
using EHub.Students;
using EHub.Subjects;

namespace EHub;

public class EHubApplicationAutoMapperProfile : Profile
{
    public EHubApplicationAutoMapperProfile()
    {
        CreateMap<Student, StudentDto>();
        CreateMap<Staff, StaffDto>();
        CreateMap<Subject, SubjectDto>();
    }
}
