import { AppError } from '../utils/AppError.js';

// Validira req.body / req.query / req.params zod šemom.
//   router.post('/x', validate({ body: mojaSema }), handler)
// Očišćene vrednosti stavlja u req.valid.body, req.valid.query, req.valid.params.
export function validate(schemas) {
  return (req, _res, next) => {
    req.valid = {};
    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part]);
      if (!result.success) {
        const details = result.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        }));
        throw new AppError(422, 'VALIDATION_ERROR', 'Podaci nisu ispravni', details);
      }
      req.valid[part] = result.data;
    }
    next();
  };
}
