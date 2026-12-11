import Submit from '../Submit';
import { saveListing } from '../actions';

export default function ListingForm({ p = {} }) {
  return (
    <form action={saveListing} className="card">
      <h2>{p.id ? 'Edit listing' : 'Add a listing'}</h2>
      {p.id && <input type="hidden" name="id" value={p.id} />}
      <label>Title<input name="title" defaultValue={p.title} required maxLength="150" /></label>
      <div className="row">
        <label>Location<input name="location" defaultValue={p.location} required /></label>
        <label>Rent per month (KES)<input name="price" type="number" min="500" defaultValue={p.price} required /></label>
        <label>Bedrooms<input name="bedrooms" type="number" min="0" max="20" defaultValue={p.bedrooms ?? 1} required /></label>
      </div>
      <label>Features (comma separated)<input name="features" defaultValue={p.features} placeholder="Water, Parking, Security" /></label>
      <label>Description<textarea name="description" rows="3" defaultValue={p.description} required /></label>
      <label>Photo (optional)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <Submit>{p.id ? 'Save changes' : 'Publish listing'}</Submit>
    </form>
  );
}
